const { test, expect, API, state, startPractice, correctFor, tc, actual, watch } = require("../fixtures/test-data");
const M = "Quizzes & mistakes";

test.describe(M, () => {
  tc("FUNC-020", "Quick quiz from the quiz builder", {
    module: M, scenario: "Quiz (UI)", steps: "Open /quizzes, choose 10 questions, start",
    data: "Student A", expected: "Quiz attempt opens with the chosen number of questions (or fewer if the bank is small)", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx.newPage();
    const w = watch(page);
    await page.goto("/quizzes");
    const start = page.getByRole("button", { name: /start/i }).first();
    await start.click();
    await page.waitForURL(/\/attempt\//, { timeout: 15000 });
    const id = page.url().split("/attempt/")[1];
    const att = await (await page.request.get(`${API}/attempts/${id}`)).json();
    actual(info, `Quiz started: mode=${att.mode}, ${att.questions.length} questions; console errors ${w.errors.length}`);
    expect(att.questions.length).toBeGreaterThan(0);
    await page.request.post(`${API}/attempts/${id}/submit`);
    await ctx.close();
  });

  tc("FUNC-021", "Quiz validation: question count limits", {
    module: M, scenario: "Quiz API validation", steps: "POST /practice mode=quiz with count 2 and 500",
    data: "count=2, count=500", expected: "422 for both (allowed 5–100)", severity: "Low",
  }, async ({ playwright, baseURL }, info) => {
    const a = await playwright.request.newContext({ baseURL, storageState: state().students.A.storage });
    const r1 = await a.post(`${API}/practice`, { data: { category: "HAT-I", mode: "quiz", count: 2 } });
    const r2 = await a.post(`${API}/practice`, { data: { category: "HAT-I", mode: "quiz", count: 500 } });
    actual(info, `count 2 → ${r1.status()}, count 500 → ${r2.status()}`);
    expect(r1.status()).toBe(422);
    expect(r2.status()).toBe(422);
  });

  tc("FUNC-022", "Wrong answers appear in the mistake notebook", {
    module: M, scenario: "Mistake notebook", steps: "Answer two questions wrongly, submit, read /me/mistakes and open /mistakes",
    data: "Student A", expected: "The wrong questions are listed; page renders", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const req = ctx.request;
    const id = await startPractice(req, { count: 5 });
    const att = await (await req.get(`${API}/attempts/${id}`)).json();
    const wrongStems = [];
    const answers = att.questions.slice(0, 2).map((q, i) => {
      const k = correctFor(q.stem) || "A";
      wrongStems.push(q.stem);
      return { position: q.position, selected: k === "A" ? "B" : "A", marked: false, seq: i + 1 };
    });
    await req.put(`${API}/attempts/${id}/answers`, { data: { answers } });
    await req.post(`${API}/attempts/${id}/submit`);
    const m = await (await req.get(`${API}/me/mistakes?kind=wrong`)).json();
    const text = JSON.stringify(m);
    const found = wrongStems.filter((s) => text.includes(s.slice(0, 30))).length;
    const page = await ctx.newPage();
    const w = watch(page);
    await page.goto("/mistakes");
    actual(info, `${found}/2 wrong questions found in /me/mistakes; page console errors ${w.errors.length}`);
    expect(found).toBe(2);
    await ctx.close();
  });

  tc("FUNC-023", "Practise mistakes again", {
    module: M, scenario: "Mistakes practice", steps: "POST /practice mode=mistakes",
    data: "Student A (has mistakes)", expected: "Attempt created from own mistakes", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const a = await playwright.request.newContext({ baseURL, storageState: state().students.A.storage });
    const r = await a.post(`${API}/practice`, { data: { category: "HAT-I", mode: "mistakes", count: 5 } });
    actual(info, `Status ${r.status()}`);
    expect(r.status()).toBe(201);
    await a.post(`${API}/attempts/${(await r.json()).id}/submit`);
  });
});
