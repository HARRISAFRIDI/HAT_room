import pytest


async def make_paper(admin, category, subjects):
    exam = category.split("-")[0]
    csv = "exam,subject,question,option_a,option_b,option_c,option_d,correct\n"
    for subject in subjects:
        csv += f"{exam},{subject},Sample {category} {subject}?,One,Two,Three,Four,B\n"
    response = await admin.post(
        "/admin/questions/import",
        files={"file": ("paper.csv", csv.encode(), "text/csv")},
        data={
            "category": category,
            "purpose": "past_paper",
            "paper_title": f"{category} review",
            "publish": "true",
            "dry_run": "false",
        },
    )
    assert response.status_code == 200, response.text
    return response.json()["paper_id"]


def slot(mid, item):
    return f"/admin/past-papers/{mid}/questions/{item['position']}/{item['question_id']}"


@pytest.mark.parametrize(
    "category,subjects",
    [
        ("HAT-I", ["Verbal", "Analytical", "Quantitative"]),
        ("USAT-E", ["Physics", "Chemistry", "Quantitative"]),
        ("USAT-M", ["Chemistry", "Physics", "English"]),
    ],
)
async def test_paper_questions(admin, other_student, question_bank, category, subjects):
    mid = await make_paper(admin, category, subjects)
    detail = f"/admin/mock-tests/{mid}"
    first, second, third = (await admin.get(detail)).json()["questions"]
    path = slot(mid, first)
    await other_student.patch("/me", json={"preferred_category": category})
    attempt = (await other_student.post(f"/past-papers/{mid}/start")).json()["id"]
    assert (await other_student.delete(path)).status_code == 403
    assert (await other_student.get(path + "/replacements")).status_code == 403
    for item, subject in zip((first, second, third), subjects, strict=True):
        options = (await admin.get(slot(mid, item) + "/replacements")).json()
        assert options["more"] and len(options["items"]) == 10
        assert all(subject in row["stem"] for row in options["items"])
    choices = (await admin.get(path + "/replacements")).json()["items"]
    wrong = (await admin.get(slot(mid, second) + "/replacements")).json()["items"][0]
    assert (await admin.put(path, json={"replacement_id": wrong["question_id"]})).status_code == 400
    replacement = choices[0]["question_id"]
    assert (await admin.put(path, json={"replacement_id": replacement})).status_code == 200
    assert (await admin.delete(path)).status_code == 409
    changed = (await admin.get(detail)).json()["questions"][0]
    assert changed["question_id"] == replacement and changed["section"] == first["section"]
    path = slot(mid, changed)
    assert (await admin.put(path, json={"replacement_id": replacement})).status_code == 400
    edit = {
        "stem": "Corrected for this paper",
        "option_a": "A",
        "option_b": "B",
        "option_c": "C",
        "option_d": "D",
        "correct_option": "D",
        "explanation": "Reason",
    }
    assert (await admin.put(path, json={**edit, "subject_id": 123})).status_code == 422
    assert (await admin.put(path, json=edit)).status_code == 200
    edited = (await admin.get(detail)).json()["questions"][0]
    assert edited["stem"] == edit["stem"] and edited["subject"] == first["subject"]
    assert edited["correct"] == "D" and edited["explanation"] == "Reason"
    assert (await admin.get(f"/admin/questions/{replacement}")).json()["stem"] == changed["stem"]
    assert (await admin.delete(slot(mid, second))).status_code == 200
    paper = (await admin.get(detail)).json()
    assert paper["question_count"] == 2
    assert paper["questions"] == [edited, {**third, "position": 2}]
    original = (await other_student.get(f"/attempts/{attempt}")).json()["questions"]
    assert len(original) == 3 and original[0]["stem"] == first["stem"]
    assert (await admin.delete(slot(mid, edited))).status_code == 200
    assert (await admin.delete(slot(mid, {**third, "position": 1}))).status_code == 400


async def test_replacement_scope_and_search(admin, question_bank):
    paths = []
    for category in ("HAT-IV", "USAT-M"):
        mid = await make_paper(admin, category, ["Quantitative"])
        item = (await admin.get(f"/admin/mock-tests/{mid}")).json()["questions"][0]
        paths.append(slot(mid, item))
    hat, usat = paths
    url = usat + "/replacements"
    first = (await admin.get(url)).json()["items"]
    second = (await admin.get(url, params={"page": 2})).json()["items"]
    assert second and not ({q["question_id"] for q in first} & {q["question_id"] for q in second})
    match = (await admin.get(url, params={"q": first[0]["stem"]})).json()["items"]
    assert match == [first[0]]
    cross_exam = await admin.put(hat, json={"replacement_id": first[0]["question_id"]})
    assert cross_exam.status_code == 400
