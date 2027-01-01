from datetime import UTC, date, datetime

from sqlalchemy import text

from db.session import get_sessionmaker
from services import premium_service


async def test_finance_access(admin, free_student):
    assert (await free_student.get("/admin/finance")).status_code == 403
    response = await admin.get("/admin/finance")
    assert response.status_code == 200
    assert "no-store" in response.headers["cache-control"]
    data = response.json()
    assert set(data) == {"approved", "pending", "daily"}
    assert len(data["daily"]) == 90
    assert set(data["daily"][0]) == {"day", "amount", "payments"}


async def test_finance_approval_dates(admin, free_student, monkeypatch):
    now = datetime(2027, 1, 1, 20, tzinfo=UTC)
    monkeypatch.setattr(premium_service, "utcnow", lambda: now)
    uid = (await free_student.get("/me")).json()["id"]
    async with get_sessionmaker()() as db:
        before = await premium_service.finance_summary(db)
        for status, amount, reviewed in [
            ("approved", 200, datetime(2027, 1, 1, 18, 59, tzinfo=UTC)),
            ("approved", 350, datetime(2027, 1, 1, 19, tzinfo=UTC)),
            ("approved", 450, now),
            ("approved", 125, datetime(2026, 1, 1, tzinfo=UTC)),
            ("pending", 300, None),
            ("rejected", 900, now),
        ]:
            await db.execute(
                text("""
                INSERT INTO payment_requests
                (user_id, amount, status, reviewed_at, receipt, receipt_type)
                VALUES (:uid, :amount, :status, :reviewed, :receipt, 'image/png')
            """),
                dict(uid=uid, amount=amount, status=status, reviewed=reviewed, receipt=b"test"),
            )
        result = await premium_service.finance_summary(db)
        assert result["approved"]["amount"] - before["approved"]["amount"] == 1125
        assert result["approved"]["payments"] - before["approved"]["payments"] == 4
        assert result["pending"]["amount"] - before["pending"]["amount"] == 300
        assert result["daily"][-1]["day"] == "2027-01-02"
        assert result["daily"][-1]["amount"] - before["daily"][-1]["amount"] == 800
        assert result["daily"][-2]["amount"] - before["daily"][-2]["amount"] == 200
        assert result["daily"][:-2] == before["daily"][:-2]
        approvals = await premium_service.approvals_on(db, date(2027, 1, 2))
        assert [row["amount"] for row in approvals if row["approved_at"] == now] == [450]
        await db.rollback()
