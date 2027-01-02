import asyncio
import base64
import json
import os
from uuid import uuid4

import pytest
from sqlalchemy import text

from core.config import get_settings
from core.errors import AppError
from db.session import get_sessionmaker
from services.ai import keys, service, tutor

original_generate = tutor.generate


@pytest.mark.parametrize(
    "context,label,coach",
    [
        ({"message": "How am I doing?"}, "progress", True),
        ({"message": "Plan my revision"}, "coach", True),
        ({"message": "Where is the notebook?"}, "navigation", False),
        ({"message": "Explain ratios"}, "teach", False),
        ({"message": "Any tips?", "mcq": {}}, "coach", False),
        ({"action": "readiness"}, None, True),
        ({"action": "plan"}, None, True),
        ({"action": "mistakes"}, None, True),
        ({"action": "lesson"}, None, False),
        ({"action": "mistakes", "message": "Explain fractions"}, "teach", False),
        ({"mcq": {}}, None, False),
    ],
)
async def test_response_style(monkeypatch, context, label, coach):
    async def load_learning():
        return {"accuracy": 72}

    async def generate(key, instruction, data):
        if "Classify" in instruction:
            assert label
            return label
        assert (tutor.COACH in instruction) == coach
        assert ("Avoid Markdown" in instruction) != coach
        assert ("learning" in data) == (coach and bool(context.get("message")))
        return "Answer"

    monkeypatch.setattr(tutor, "generate", generate)
    assert await tutor.run(
        ["dummy"], context, load_learning=load_learning if "mcq" not in context else None
    ) == ("Answer", 0)


@pytest.mark.parametrize("question", [False, True])
async def test_simple_lesson(monkeypatch, question):
    calls = []

    async def generate(key, instruction, data):
        calls.append(instruction)
        if "Classify" in instruction:
            return "simple"
        return (
            "1. Half means two equal parts.\n2. نصف یعنی آدھا۔\n"
            "Trick: Divide by two.\nNote to remember\nدونوں حصے برابر ہوں۔\n"
            "**Analogy**\nShare a roti equally with a friend."
        )

    monkeypatch.setattr(tutor, "generate", generate)
    context = {"message": "Simplify this" if question else "Explain halves in simple terms"}
    if question:
        context["mcq"] = {"question": "What is one half?"}
    answer, _ = await tutor.run(["dummy"], context)
    assert len(calls) == 2 and tutor.SIMPLE_LESSON in calls[1]
    assert "آدھا۔\n\n\n\nTrick\nDivide by two." in answer
    assert "\n\nNote to remember\nدونوں" in answer
    assert "\n\nAnalogy\nShare" in answer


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
    assert follow.json()["turns"][0]["message"] == "Why?"
    assert (await c.post("/ai/chat", json=ref)).json()["turns"] == []
    mock = (await c.post("/attempts", json={"category": "USAT-E"})).json()["id"]
    for body in (ref, {"mode": "general", "message": "help"}):
        assert (await c.post("/ai/chat", json=body)).status_code == 403
    await c.post(f"/attempts/{mock}/submit")
    assert (await c.post("/ai/chat", json={**ref, "attempt_id": mock})).status_code == 200
    await c.post(f"/attempts/{mock}/essays/start")
    assert (await c.post("/ai/chat", json=ref)).status_code == 403


async def test_admin_review_is_private(admin, free_student, question_bank, fake):
    async with get_sessionmaker()() as db:
        qid = await db.scalar(text("select min(id) from questions where status='published'"))
    data = {"mode": "general", "message": f"Review #{qid}"}
    assert (await admin.post("/ai/chat", json=data)).status_code == 200
    assert fake[-1]["admin"]["review"]["id"] == qid
    assert "USAT-E" in fake[-1]["admin"]["blueprints"]
    assert (await free_student.post("/ai/chat", json=data)).status_code == 200
    assert "admin" not in fake[-1]
    assert (await free_student.post("/ai/chat", json={**data, "admin": True})).status_code == 422
    assert not (await admin.get("/admin/ai/messages?q=admin@test.pk")).json()["items"]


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
            assert not status[mode] and status["general"] != status["question"]
    finally:
        await admin.put("/admin/ai", json=original)


async def test_status_before_theme_migration(free_student, monkeypatch):
    settings = service.settings

    async def legacy_settings(db):
        config = await settings(db)
        config.pop("theme")
        return config

    monkeypatch.setattr(service, "settings", legacy_settings)
    response = await free_student.get("/ai/status")
    assert response.json() == {"general": True, "question": True, "theme": "lagoon"}


async def test_hatbot_theme(admin, free_student):
    original = (await admin.get("/admin/ai")).json()
    assert original["theme"] == "lagoon"
    payload = {**original, "theme": "orchid"}
    assert (await free_student.put("/admin/ai", json=payload)).status_code == 403
    assert (await admin.put("/admin/ai", json={**payload, "theme": "unknown"})).status_code == 422
    try:
        for theme in ("orchid", "sunset", "forest", "ocean", "rose", "lagoon"):
            result = await admin.put("/admin/ai", json={**original, "theme": theme})
            assert result.status_code == 200
            assert (await free_student.get("/ai/status")).json()["theme"] == theme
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
    assert chat["remaining"] == 3 and chat["turns"] == []


async def test_pool_and_messages(admin, free_student, monkeypatch):
    import httpx

    path = "/admin/ai/keys"
    messages = "/admin/ai/messages"
    backup = "backup-test-secret-12345"
    config = get_settings()
    monkeypatch.setattr(config, "super_admin_emails", "")
    assert (await admin.post(path, json={"key": backup})).status_code == 403
    monkeypatch.setattr(config, "super_admin_emails", "admin@test.pk")
    async with get_sessionmaker()() as db:
        try:
            saved = await admin.post(path, json={"key": backup})
            assert saved.status_code == 200 and backup not in saved.text
            first, second = saved.json()["keys"]
            assert (await admin.post(path, json={"key": backup})).status_code == 409
            calls = []

            async def generate(key, instruction, data, **kwargs):
                calls.append(key)
                if key != backup:
                    await tutor.check_status(httpx.Response(400, text="API key expired"))
                return "teach" if "Classify" in instruction else "A useful reply"

            monkeypatch.setattr(tutor, "generate", generate)
            body = {"mode": "general", "message": "Review ratios"}
            reply = await free_student.post("/ai/chat", json=body)
            assert reply.json()["remaining"] == 4
            assert calls == ["dummy-secret", backup, backup]
            assert (await admin.get("/admin/ai")).json()["keys"] == [second, first]
            assert (await free_student.get(messages)).status_code == 403
            item = (await admin.get(messages)).json()["items"][0]
            assert item["preview"] == body["message"]
            detail = messages + "/" + str(item["id"])
            assert (await free_student.get(detail)).status_code == 403
            assert (await admin.get(detail)).json()["items"] == [
                {"id": item["id"], "message": body["message"], "answer": "A useful reply"}
            ]
            assert (await admin.get(messages, params={"q": "no-match-here"})).json()["items"] == []

            async def exhausted(*args, **kwargs):
                await tutor.check_status(httpx.Response(429))

            monkeypatch.setattr(tutor, "generate", exhausted)
            assert (await free_student.post("/ai/chat", json=body)).status_code == 503
            history = (await free_student.post("/ai/chat", json={"mode": "general"})).json()
            assert history["remaining"] == 4 and history["turns"] == []
            assert (await admin.delete(path + "/" + first["id"])).status_code == 200
            assert (await admin.delete(path + "/" + second["id"])).status_code == 409
        finally:
            await db.execute(text("UPDATE hatroom_ai.settings SET ciphertext=NULL"))
            await db.commit()


async def test_unreadable_key_and_stream_failover(monkeypatch):
    import httpx

    monkeypatch.setattr(tutor, "generate", original_generate)
    calls = []

    async def chunks(client, url, headers, payload, streaming):
        key = headers["x-goog-api-key"]
        calls.append((key, streaming))
        if streaming and key == "primary":
            await tutor.check_status(httpx.Response(403))
        value = "answer" if streaming else "teach"
        yield {"candidates": [{"finishReason": "STOP", "content": {"parts": [{"text": value}]}}]}

    monkeypatch.setattr(tutor, "chunks", chunks)
    output = []

    async def emit(delta):
        output.append(delta)

    result = await tutor.run(
        [keys.try_decrypt("broken"), "primary", "backup"], {"message": "study"}, emit=emit
    )
    assert result == ("answer", 2)
    assert output == ["answer"]
    assert calls == [("primary", False), ("primary", True), ("backup", True)]


async def test_study_reports(other_student, question_bank, fake):
    c = other_student
    await c.patch("/me", json={"preferred_category": "USAT-E"})
    body = {"mode": "general", "action": "readiness"}
    first = (await c.post("/ai/chat", json=body)).json()
    assert first["turns"][0]["message"] == "Check my readiness"
    assert fake[-1]["study_data"]["category"]["code"] == "USAT-E"
    assert fake[-1]["recent_mocks"] == []
    assert (await c.post("/ai/chat", json=body)).json() == first
    assert len(fake) == 1
    await c.post("/ai/chat", json={**body, "message": "What next?"})
    assert fake[-1]["history"] == first["turns"]
    assert (await c.post("/ai/chat", json=body)).json()["turns"] == first["turns"]
    assert (await c.post("/ai/chat", json={"mode": "general"})).json()["turns"] == []
    body["action"] = "mistakes"
    assert (await c.post("/ai/chat", json=body)).status_code == 400
    plan = (await c.post("/study-plans", json={"kind": "14", "daily_minutes": 60})).json()
    body["action"] = "plan"
    assert (await c.post("/ai/chat", json=body)).status_code == 200
    assert len(fake[-1]["study_data"]["schedule"]) == 7
    assert (await c.get("/study-plans/current")).json() == plan

    aid = (await c.post("/attempts", json={"category": "USAT-E"})).json()["id"]
    assert (await c.post("/ai/chat", json=body)).status_code == 403
    answers = [{"position": i, "selected": "A", "marked": False, "seq": i} for i in range(1, 26)]
    await c.put(f"/attempts/{aid}/answers", json={"answers": answers})
    await c.post(f"/attempts/{aid}/submit")
    body["action"] = "mistakes"
    assert (await c.post("/ai/chat", json=body)).status_code == 200
    sample = fake[-1]["study_data"]["recent_wrong"]
    assert 0 < len(sample) <= 15
    assert all(row["chosen"].startswith("A") and row["chosen"] != row["correct"] for row in sample)
    body["action"] = "readiness"
    assert (await c.post("/ai/chat", json=body)).status_code == 200
    assert len(fake[-1]["recent_mocks"]) == 1


async def test_lesson_scope(free_student, fake, monkeypatch):
    from services import lesson_service

    async def lesson(db, user, lid):
        return {"locked": lid == 2, "title": "Ratios", "body": [{"text": "Example"}]}

    monkeypatch.setattr(lesson_service, "lesson", lesson)
    body = {"mode": "general", "action": "lesson"}
    c = free_student
    assert (await c.post("/ai/chat", json=body)).status_code == 422
    assert (await c.post("/ai/chat", json={**body, "lesson_id": 2})).status_code == 403
    assert not fake
    assert (await c.post("/ai/chat", json={**body, "lesson_id": 1})).status_code == 200
    assert "Example" in fake[-1]["study_data"]["excerpt"]


def test_learning_rankings():
    from services.ai.analytics import extremes, stats

    levels = [
        dict(name=name, **stats(n, correct))
        for name, n, correct in [("A", 5, 3), ("B", 10, 6), ("C", 5, 5), ("D", 1, 0)]
    ]
    assert extremes(levels) == dict(lowest=["A", "B"], highest=["C"], eligible=3)
    assert extremes(levels[-1:]) == {}


async def test_personal_learning(other_student, free_student, question_bank, fake, monkeypatch):
    profiles = []

    async def generate(key, instruction, data):
        if "Classify" in instruction:
            assert "learning" not in data
            return "progress"
        profiles.append(data["learning"])
        json.dumps(data)
        return "Personal feedback"

    monkeypatch.setattr(tutor, "generate", generate)

    async def ask(c):
        res = await c.post("/ai/chat", json={"mode": "general", "message": "My weakest topic?"})
        assert res.status_code == 200, res.text
        return profiles[-1]

    c = other_student
    for client in (c, free_student):
        await client.patch("/me", json={"preferred_category": "HAT-I"})
    assert (await ask(c))["overall"]["accuracy"] is None
    plan = await c.post("/study-plans", json={"kind": "14", "daily_minutes": 60})
    assert plan.status_code == 201
    ov = (await c.get("/categories/HAT-I/overview")).json()
    subject = next(s for s in ov["sections"] if s["code"] == "quantitative")["subjects"][0]
    practice = await c.post(
        "/practice",
        json={"category": "HAT-I", "mode": "subject", "ref_id": subject["id"], "count": 6},
    )
    aid = practice.json()["id"]
    async with get_sessionmaker()() as db:
        keys = (
            await db.execute(
                text("""
            SELECT aq.position, q.correct_option FROM attempt_questions aq
            JOIN questions q ON q.id=aq.question_id WHERE aq.attempt_id=:aid ORDER BY aq.position
        """),
                {"aid": aid},
            )
        ).all()
    for pos, correct in keys[:5]:
        choice = correct if pos <= 3 else ("B" if correct == "A" else "A")
        result = await c.post(f"/attempts/{aid}/check/{pos}", json={"selected": choice, "seq": pos})
        assert result.status_code == 200
    profile = await ask(c)
    assert profile["active_plan"]["daily_minutes"] == 60
    assert profile["active_plan"]["today"]
    assert profile["overall"]["accuracy"] == 60
    assert profile["overall"]["skipped"] == 0
    assert profile["rankings"]["subjects"]["lowest"] == [subject["name"]]
    assert profile["rankings"]["sections"]["eligible"] == 1
    assert profile["topics"][0]["accuracy"] == 60
    assert profile["topics"][0]["name"].endswith(" / Algebra")
    assert profile["trend"]["last_7_days"]["answered"] == 5
    assert profile["by_mode"]["subject"]["wrong"] == 2
    assert (await c.post(f"/attempts/{aid}/submit")).status_code == 200
    profile = await ask(c)
    assert profile["overall"]["skipped"] == 1
    assert profile["current_category_results"]["subject"]["sessions"] == 1
    assert (await ask(free_student))["overall"]["answered"] == 0


async def test_fresh_sessions_and_private_history(other_student, free_student, fake, question_bank):
    c = other_student
    first = {"mode": "general", "session_id": str(uuid4())}
    new = {"mode": "general", "session_id": str(uuid4())}
    for msg in ("Explain ratios", "Give an example"):
        response = await c.post("/ai/chat", json={**first, "message": msg})
        assert response.status_code == 200
    assert fake[-1]["history"][0]["message"] == "Explain ratios"
    assert (await c.post("/ai/chat", json=new)).json()["turns"] == []
    assert (await c.post("/ai/chat", json=first)).json()["turns"] == response.json()["turns"]
    response = await c.post("/ai/chat", json={**new, "message": "Algebra"})
    assert fake[-1]["history"] == []
    path = "/ai/history?session_id=" + new["session_id"]
    history = await c.get(path)
    assert "no-store" in history.headers["cache-control"]
    assert [t["message"] for t in history.json()["items"]] == ["Give an example", "Explain ratios"]
    assert (await free_student.get(path)).json()["items"] == []
    assert (await free_student.post("/ai/chat", json=first)).json()["turns"] == []
    assert (await c.post("/ai/chat", json=new)).json() == response.json()
    assert (await c.post("/attempts", json={"category": "USAT-E"})).is_success
    assert (await c.get(path)).status_code == 403
