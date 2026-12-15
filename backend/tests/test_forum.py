"""Discussion forum: students post and reply; admins pin, lock, delete and block."""


async def _thread(client, title="How do I solve ratio questions fast?") -> int:
    r = await client.post(
        "/forum/threads",
        json={"section": "quantitative", "title": title, "body": "I keep running out of time on ratio MCQs."},
    )
    assert r.status_code == 201, r.text
    return r.json()["id"]


async def test_students_post_and_reply(student, other_student):
    await student.patch("/me", json={"preferred_category": "HAT-I"})
    await other_student.patch("/me", json={"preferred_category": "HAT-I"})
    tid = await _thread(student)

    listed = (await other_student.get("/forum/threads?section=quantitative")).json()
    assert any(t["id"] == tid for t in listed["threads"])
    assert listed["can_moderate"] is False and listed["banned"] is False

    r = await other_student.post(f"/forum/threads/{tid}/posts", json={"body": "Cross-multiply first."})
    assert r.status_code == 201, r.text
    pid = r.json()["id"]
    t = (await student.get(f"/forum/threads/{tid}")).json()
    assert t["thread"]["reply_count"] == 1 and t["thread"]["mine"] is True
    assert t["posts"][0]["body"] == "Cross-multiply first." and t["posts"][0]["mine"] is False

    # Nobody deletes someone else's words, except an admin.
    assert (await student.delete(f"/forum/posts/{pid}")).status_code == 403
    assert (await other_student.delete(f"/forum/threads/{tid}")).status_code == 403
    assert (await other_student.delete(f"/forum/posts/{pid}")).status_code == 204
    assert (await student.get(f"/forum/threads/{tid}")).json()["thread"]["reply_count"] == 0
    assert (await student.delete(f"/forum/threads/{tid}")).status_code == 204
    assert (await student.get(f"/forum/threads/{tid}")).status_code == 404

    # Too-short text is refused with a clear reason.
    r = await student.post("/forum/threads", json={"section": "general", "title": "hi", "body": "x"})
    assert r.status_code == 400


async def test_admin_moderation(admin, student, other_student):
    await student.patch("/me", json={"preferred_category": "HAT-I"})
    tid = await _thread(student, "Is the HAT syllabus changing this year?")
    pid = (await other_student.post(f"/forum/threads/{tid}/posts", json={"body": "Spam spam spam"})).json()["id"]

    # Admin deletes any reply, pins and locks a thread.
    assert (await admin.delete(f"/forum/posts/{pid}")).status_code == 204
    r = await admin.patch(f"/admin/forum/threads/{tid}", json={"pinned": True, "locked": True})
    assert r.json() == {"pinned": True, "locked": True}
    r = await other_student.post(f"/forum/threads/{tid}/posts", json={"body": "Can I still reply?"})
    assert r.status_code == 409
    first = (await student.get("/forum/threads")).json()["threads"][0]
    assert first["id"] == tid and first["pinned"] is True

    # Admin blocks a student and wipes what they wrote; they can read but not post.
    await admin.patch(f"/admin/forum/threads/{tid}", json={"locked": False})
    await other_student.post(f"/forum/threads/{tid}/posts", json={"body": "Another rude reply"})
    own = await _thread(other_student, "A thread that will be wiped")
    uid = (await other_student.get("/me")).json()["id"]
    r = await admin.put(f"/admin/forum/bans/{uid}", json={"reason": "Spam", "delete_posts": True})
    assert r.status_code == 200 and r.json()["posts"] == 1 and r.json()["threads"] == 1
    assert (await other_student.get(f"/forum/threads/{own}")).status_code == 404
    assert (await other_student.get("/forum/threads")).json()["banned"] is True
    r = await other_student.post(f"/forum/threads/{tid}/posts", json={"body": "Let me post"})
    assert r.status_code == 403
    assert any(b["user_id"] == uid for b in (await admin.get("/admin/forum/bans")).json()["bans"])
    assert (await student.get(f"/forum/threads/{tid}")).json()["thread"]["reply_count"] == 0

    assert (await admin.delete(f"/admin/forum/bans/{uid}")).status_code == 204
    r = await other_student.post(f"/forum/threads/{tid}/posts", json={"body": "Sorry, I will behave."})
    assert r.status_code == 201

    # Students cannot use the admin tools; an admin can delete any thread.
    assert (await student.patch(f"/admin/forum/threads/{tid}", json={"pinned": False})).status_code == 403
    assert (await admin.delete(f"/forum/threads/{tid}")).status_code == 204
