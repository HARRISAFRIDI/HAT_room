const { test, expect, API, state, startPractice, tc, actual, watch } = require("../fixtures/test-data");
const M = "Results & history";

test.describe(M, () => {
  tc("FUNC-030", "Result page shows score, sections and solutions", {
    module: M, scenario: "Results", steps: "Submit a practice and open /results/{id}; open the review",
    data: "Student A", expected: "Score, per-section breakdown and answer review with explanations; no console errors", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const id = await startPractice(ctx.request, { count: 5 });
    await ctx.request.put(`${API}/attempts/${id}/answers`, { data: { answers: [{ position: 1, selected: "A", marked: false, seq: 1 }] } });
    await ctx.request.post(`${API}/attempts/${id}/submit`);
    const page = await ctx.newPage();
    const w = watch(page);
    await page.goto(`/results/${id}`);
    const review = await ctx.request.get(`${API}/results/${id}/review`);
    const rv = await review.json();
    const hasExpl = JSON.stringify(rv).includes("QA explanation");
    actual(info, `Result page loaded (${await page.title()}); review ${review.status()} with explanations: ${hasExpl}; console errors ${w.errors.length}`);
    expect(review.status()).toBe(200);
    expect(hasExpl).toBe(true);
    expect(w.errors).toEqual([]);
    await ctx.close();
  });

  tc("FUNC-031", "Answer key is hidden until submission", {
    module: M, scenario: "Exam integrity", steps: "Start a timed practice; GET the attempt and the review before submitting",
    data: "Student A", expected: "No correct answers in the attempt; review refused before submit", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const a = await playwright.request.newContext({ baseURL, storageState: state().students.A.storage });
    const id = await startPractice(a, { count: 5, timed: true });
    const att = await (await a.get(`${API}/attempts/${id}`)).json();
    const leaked = att.questions.filter((q) => q.correct || q.explanation).length;
    const review = await a.get(`${API}/results/${id}/review`);
    const res = await a.get(`${API}/results/${id}`);
    actual(info, `Questions exposing key: ${leaked}; review before submit → ${review.status()}; result before submit → ${res.status()}`);
    expect(leaked).toBe(0);
    expect(review.ok()).toBe(false);
    await a.post(`${API}/attempts/${id}/submit`);
  });

  tc("FUNC-032", "History lists the student's attempts", {
    module: M, scenario: "Previous tests", steps: "GET /me/history; open /history",
    data: "Student A", expected: "Submitted attempts listed newest first; page renders", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const h = await (await ctx.request.get(`${API}/me/history`)).json();
    const page = await ctx.newPage();
    const w = watch(page);
    await page.goto("/history");
    const dates = h.items.map((i) => i.started_at);
    const sorted = [...dates].sort().reverse();
    actual(info, `${h.total ?? h.items.length} attempts; newest first: ${JSON.stringify(dates) === JSON.stringify(sorted)}; console errors ${w.errors.length}`);
    expect(h.items.length).toBeGreaterThan(0);
    expect(dates).toEqual(sorted);
    await ctx.close();
  });

  tc("FUNC-033", "Progress overview reflects practice", {
    module: M, scenario: "Performance analytics", steps: "GET /me/overview after several attempts",
    data: "Student A", expected: "Progress seen > 0, streak active today, accuracy figures present", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const a = await playwright.request.newContext({ baseURL, storageState: state().students.A.storage });
    const ov = await (await a.get(`${API}/me/overview`)).json();
    actual(info, `seen=${ov.progress?.seen}, percent=${ov.progress?.percent}, streak current=${ov.streak?.current}, active today=${ov.streak?.active_today}`);
    expect(ov.progress.seen).toBeGreaterThan(0);
    expect(ov.streak.active_today).toBe(true);
  });
});
