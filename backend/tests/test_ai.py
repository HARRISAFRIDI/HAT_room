import asyncio
import base64
import json
import os

import pytest
from sqlalchemy import text

from core.config import get_settings
from core.errors import AppError
from db.session import get_sessionmaker
from services.ai import keys, tutor

original_generate = tutor.generate


@pytest.fixture(autouse=True)
def fake(monkeypatch):
    config = get_settings()
    monkeypatch.setattr(config, "ai_master_key", base64.b64encode(os.urandom(32)).decode())
    monkeypatch.setattr(config, "ai_bootstrap_ciphertext", keys.encrypt("dummy-secret"))
    monkeypatch.setattr(config, "super_admin_emails", "admin@test.pk")
    calls = []

    async def generate(key, instruction, data):
        calls.append(data)
        if "Classify" in instruction:
            return "deny" if data["message"] == "abuse" else "teach"
        return "Explanation"

    monkeypatch.setattr(tutor, "generate", generate)
    return calls


async def test_access_cache_and_exam_lock(other_student, free_student, question_bank, fake):
    c = other_student
    ov = (await c.get("/categories/USAT-E/overview")).json()
    subject = next(s for s in ov["sections"] if s["code"] == "quantitative")["subjects"][0]
    r = await c.post(
        "/practice",
        json={"category": "USAT-E", "mode": "subject", "ref_id": subject["id"], "count": 5},
    )
    aid = r.json()["id"]
    ref = {"mode": "question", "attempt_id": aid, "position": 1}
    assert (await c.post("/ai/chat", json=ref)).status_code == 404
    await c.post(f"/attempts/{aid}/check/1", json={"selected": "A", "seq": 1})
    results = await asyncio.gather(*(c.post("/ai/chat", json=ref) for _ in range(2)))
    assert all(r.json()["explanation"] == "Explanation" for r in results)
    assert len(fake) == 1 and "student_choice" not in fake[0]
    assert (await free_student.post("/ai/chat", json=ref)).status_code == 404
    follow = await c.post("/ai/chat", json={**ref, "message": "Why?"})
    assert follow.json()["remaining"] == 98
    assert (await c.post("/ai/chat", json=ref)).json()["turns"][0]["message"] == "Why?"
    mock = (await c.post("/attempts", json={"category": "USAT-E"})).json()["id"]
    for body in (ref, {"mode": "general", "message": "help"}):
        assert (await c.post("/ai/chat", json=body)).status_code == 403
    await c.post(f"/attempts/{mock}/submit")
    assert (await c.post("/ai/chat", json={**ref, "attempt_id": mock})).status_code == 200
    await c.post(f"/attempts/{mock}/essays/start")
    assert (await c.post("/ai/chat", json=ref)).status_code == 403


async def test_limits_and_privacy(free_student, other_student, monkeypatch):
    c = free_student
    body = {"mode": "general", "message": "explain ratios"}
    assert (await c.post("/ai/chat", json={**body, "message": "abuse"})).status_code == 403
    for _ in range(4):
        assert (await c.post("/ai/chat", json=body)).status_code == 200
    assert (await c.post("/ai/chat", json=body)).status_code == 429
    assert (await other_student.post("/ai/chat", json={"mode": "general"})).json()["turns"] == []
    assert (await c.get("/admin/ai")).status_code == 403

    async def unavailable(*args):
        raise AppError(503, "provider", "unavailable")

    monkeypatch.setattr(tutor, "generate", unavailable)
    assert (await other_student.post("/ai/chat", json=body)).status_code == 503
    assert (await other_student.post("/ai/chat", json={"mode": "general"})).json()[
        "remaining"
    ] == 100


async def test_switches(admin, free_student):
    original = (await admin.get("/admin/ai")).json()
    assert "ciphertext" not in original
    try:
        for mode in ("question", "general"):
            result = await admin.put("/admin/ai", json={**original, mode: False})
            assert result.status_code == 200
            status = (await free_student.get("/ai/status")).json()
            assert not status[mode] and sum(status.values()) == 1
    finally:
        await admin.put("/admin/ai", json=original)


async def test_key_rotation(admin, monkeypatch):
    config = get_settings()
    original = (await admin.get("/admin/ai")).json()
    secret = "test-key-for-rotation-only"
    monkeypatch.setattr(config, "super_admin_emails", "")
    payload = {**original, "key": secret}
    assert (await admin.put("/admin/ai", json=payload)).status_code == 403
    monkeypatch.setattr(config, "super_admin_emails", "admin@test.pk")
    async with get_sessionmaker()() as db:
        try:
            response = await admin.put("/admin/ai", json=payload)
            assert response.status_code == 200
            assert secret not in response.text and "ciphertext" not in response.text
            stored = await db.scalar(text("SELECT ciphertext FROM hatroom_ai.settings"))
            assert secret not in stored and keys.decrypt(stored) == secret
        finally:
            await db.execute(text("UPDATE hatroom_ai.settings SET ciphertext=NULL"))
            await db.commit()


async def test_streaming_tutor(free_student, monkeypatch):
    # Exercise the actual parser/graph with split provider events.
    monkeypatch.setattr(tutor, "generate", original_generate)

    async def chunks(client, url, headers, payload, streaming):
        message = json.loads(payload["contents"][0]["parts"][0]["text"])["message"]
        texts = ["deny" if message == "abuse" else "teach"]
        if streaming:
            texts = ["First ", "line", " and next"]
        for index, value in enumerate(texts):
            candidate = {"content": {"parts": [{"text": value}]}}
            if index == len(texts) - 1 and (not streaming or message != "interrupted"):
                candidate["finishReason"] = "STOP"
            yield {"candidates": [candidate]}

    monkeypatch.setattr(tutor, "chunks", chunks)

    async def ask(message):
        response = await free_student.post(
            "/ai/chat",
            headers={"Accept": "text/event-stream"},
            json={"mode": "general", "message": message},
        )
        assert response.headers["content-type"].startswith("text/event-stream")
        return [
            json.loads(line[5:]) for line in response.text.splitlines() if line.startswith("data:")
        ]

    events = await ask("help")
    assert [e["delta"] for e in events[:-1]] == ["First ", "line", " and next"]
    assert events[-1]["done"]["turns"] == [{"message": "help", "answer": "First line and next"}]
    blocked = await ask("abuse")
    assert len(blocked) == 1 and blocked[0]["error"]["code"] == "ai_scope"
    assert (await ask("interrupted"))[-1]["error"]["status"] == 503
    chat = (await free_student.post("/ai/chat", json={"mode": "general"})).json()
    assert chat["remaining"] == 3 and len(chat["turns"]) == 1
