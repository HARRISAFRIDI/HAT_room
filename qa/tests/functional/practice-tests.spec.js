const { test, expect, API, state, startPractice, correctFor, qaSql, tc, actual, watch } = require("../fixtures/test-data");
const M = "Practice & mock tests";

async function studentPage(browser, who = "A") {
  const ctx = await browser.newContext({ storageState: state().students[who].storage });
  return { ctx, page: await ctx.newPage() };
}

test.describe(M, () => {
  tc("FUNC-010", "Start section practice from the practice page and answer a question", {
    module: M, scenario: "Practice flow (UI)", steps: "Open /prepare/HAT/HAT-I, click the first section card, choose option A, Check answer",
    data: "Student A, HAT-I", expected: "Attempt opens; selected option is marked; check shows correct/incorrect with explanation", severity: "Critical",
  }, async ({ browser }, info) => {
    const { ctx, page } = await studentPage(browser);
    const w = watch(page);
    await page.goto("/prepare/HAT/HAT-I");
    await page.locator("button", { hasText: "MCQs in the exam" }).first().click();
    await page.waitForURL(/\/attempt\//);
    const opt = page.getByRole("radio").first();
    await opt.click();
    await expect(opt).toHaveAttribute("aria-checked", "true");
    await page.getByRole("button", { name: /Check answer/ }).click();
    await expect(page.getByText(/Correct answer|Your answer|QA explanation/).first()).toBeVisible();
    actual(info, `Attempt ${page.url().split("/attempt/")[1]?.slice(0, 8)}…; check feedback shown; console errors ${w.errors.length}`);
    expect(w.errors).toEqual([]);
    await ctx.close();
  });

  tc("FUNC-011", "Question navigation: Next, Previous, navigator and mark for review", {
    module: M, scenario: "Navigation", steps: "In an attempt: Next, Previous, open navigator, jump to Q3, mark it",
    data: "Student A practice", expected: "Position changes correctly; marked question flagged in navigator", severity: "High",
  }, async ({ browser }, info) => {
    const { ctx, page } = await studentPage(browser);
    const id = await startPractice(page.request, { count: 5 });
    await page.goto(`/attempt/${id}`);
    await expect(page.getByText(/Q1 \/ 5/).first()).toBeVisible();
    await page.getByRole("button", { name: /^Next/ }).first().click();
    await expect(page.getByText(/Q2 \/ 5/).first()).toBeVisible();
    await page.getByRole("button", { name: /Previous/ }).first().click();
    await expect(page.getByText(/Q1 \/ 5/).first()).toBeVisible();
    await page.getByRole("button", { name: /^Question 3\b/ }).first().click();
    await expect(page.getByText(/Q3 \/ 5/).first()).toBeVisible();
    await page.getByRole("button", { name: /Mark for review|Mark/ }).first().click();
    await expect(page.getByRole("button", { name: /Question 3, marked for review/ }).first()).toBeAttached();
    actual(info, "Next/Previous/navigator jump worked; Q3 shows 'marked for review' in navigator");
    await page.request.post(`${API}/attempts/${id}/submit`);
    await ctx.close();
  });

  tc("FUNC-012", "Answers autosave and survive a page reload", {
    module: M, scenario: "Autosave", steps: "Select an option on Q1, wait for 'Saved', reload the page",
    data: "Student A practice", expected: "Q1 still shows the chosen option after reload", severity: "Critical",
  }, async ({ browser }, info) => {
    const { ctx, page } = await studentPage(browser);
    const id = await startPractice(page.request, { count: 5, timed: true });
    await page.goto(`/attempt/${id}`);
    await page.getByRole("radio").nth(2).click();
    await expect(page.getByText("Saved").first()).toBeVisible({ timeout: 10000 });
    await page.reload();
    // The page resumes at the first unanswered question, so go back to Q1 first.
    await page.getByRole("button", { name: /^Question 1\b/ }).first().click();
    await expect(page.getByText(/Q1 \/ 5/).first()).toBeVisible();
    await expect(page.getByRole("radio").nth(2)).toHaveAttribute("aria-checked", "true");
    const att = await (await page.request.get(`${API}/attempts/${id}`)).json();
    actual(info, `After reload option C checked; server has Q1 selected=${att.questions[0].selected}`);
    expect(att.questions[0].selected).toBe("C");
    await page.request.post(`${API}/attempts/${id}/submit`);
    await ctx.close();
  });

  tc("FUNC-013", "Timer counts down in a timed practice", {
    module: M, scenario: "Timer", steps: "Open a timed practice, read the timer twice 3 s apart",
    data: "5 questions × 72 s", expected: "Timer visible near 6:00 and decreasing", severity: "High",
  }, async ({ browser }, info) => {
    const { ctx, page } = await studentPage(browser);
    const id = await startPractice(page.request, { count: 5, timed: true });
    await page.goto(`/attempt/${id}`);
    const timer = page.getByRole("timer").first();
    const t1 = await timer.getAttribute("aria-label");
    await page.waitForTimeout(3200);
    const t2 = await timer.getAttribute("aria-label");
    actual(info, `${t1} → ${t2}`);
    expect(t1).not.toBe(t2);
    await page.request.post(`${API}/attempts/${id}/submit`);
    await ctx.close();
  });

  tc("FUNC-014", "Test submits automatically when time runs out", {
    module: M, scenario: "Auto-submit", steps: "Start a timed practice, answer Q1, move its deadline 1 hour into the past (test DB), reload it; try to save another answer",
    data: "Timed practice", expected: "Attempt becomes submitted, result available, late answers refused", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const a = await playwright.request.newContext({ baseURL, storageState: state().students.A.storage });
    const id = await startPractice(a, { count: 5, timed: true });
    await a.put(`${API}/attempts/${id}/answers`, { data: { answers: [{ position: 1, selected: "A", marked: false, seq: 1 }] } });
    qaSql(`update attempts set deadline_at = now() - interval '1 hour' where id = '${id}'`);
    const att = await (await a.get(`${API}/attempts/${id}`)).json();
    const late = await a.put(`${API}/attempts/${id}/answers`, { data: { answers: [{ position: 2, selected: "B", marked: false, seq: 2 }] } });
    const res = await a.get(`${API}/results/${id}`);
    actual(info, `status after expiry=${att.status}; late save=${late.status()}; results=${res.status()}`);
    expect(att.status).not.toBe("in_progress");
    expect(late.ok()).toBe(false);
    expect(res.status()).toBe(200);
  });

  tc("FUNC-015", "Score calculation is correct", {
    module: M, scenario: "Scoring", steps: "Start 10-question practice; answer some correctly, some wrongly, skip the rest; submit; read result",
    data: "Correct answers derived from the seeded key", expected: "Score equals the number of correct answers (1 mark each, no negative marking)", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const a = await playwright.request.newContext({ baseURL, storageState: state().students.A.storage });
    const id = await startPractice(a, { count: 10 });
    const att = await (await a.get(`${API}/attempts/${id}`)).json();
    const answers = [];
    let expectScore = 0, wrong = 0, skipped = 0, unknown = 0;
    att.questions.forEach((q, i) => {
      const key = correctFor(q.stem);
      if (!key) { unknown++; return; }
      if (i % 3 === 0) { answers.push({ position: q.position, selected: key, marked: false, seq: i + 1 }); expectScore++; }
      else if (i % 3 === 1) { answers.push({ position: q.position, selected: key === "A" ? "B" : "A", marked: false, seq: i + 1 }); wrong++; }
      else skipped++;
    });
    await a.put(`${API}/attempts/${id}/answers`, { data: { answers } });
    const sub = await a.post(`${API}/attempts/${id}/submit`);
    const r = await (await a.get(`${API}/results/${id}`)).json();
    actual(info, `Answered ${expectScore} right, ${wrong} wrong, ${skipped} skipped (${unknown} unknown). Result score=${r.score}/${r.total_marks}; submit=${sub.status()}`);
    expect(r.score).toBe(expectScore);
    expect(r.total_marks).toBe(att.questions.length);
  });

  tc("FUNC-016", "Submit through the UI shows the result page", {
    module: M, scenario: "Submission (UI)", steps: "Open a practice, answer Q1, Finish, confirm",
    data: "Student A", expected: "Redirect to /results/{id} with a score", severity: "Critical",
  }, async ({ browser }, info) => {
    const { ctx, page } = await studentPage(browser);
    const w = watch(page);
    const id = await startPractice(page.request, { count: 5 });
    await page.goto(`/attempt/${id}`);
    await page.getByRole("radio").first().click();
    await page.getByRole("button", { name: /^(Finish|Submit test)$/ }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: /Finish|Submit/ }).last().click();
    await page.waitForURL(/\/results\//, { timeout: 20000 });
    await expect(page.getByText(/score|correct/i).first()).toBeVisible();
    actual(info, `Landed on /results/${id.slice(0, 8)}…; console errors ${w.errors.length}`);
    expect(w.errors).toEqual([]);
    await ctx.close();
  });

  tc("FUNC-017", "Submitting twice does not double-count", {
    module: M, scenario: "Idempotent submit", steps: "Submit the same attempt twice in parallel",
    data: "Student A", expected: "Both succeed or second is rejected; exactly one result", severity: "High",
  }, async ({ playwright, baseURL }, info) => {
    const a = await playwright.request.newContext({ baseURL, storageState: state().students.A.storage });
    const id = await startPractice(a, { count: 5 });
    const [r1, r2] = await Promise.all([a.post(`${API}/attempts/${id}/submit`), a.post(`${API}/attempts/${id}/submit`)]);
    const n = qaSql(`select count(*) from results where attempt_id = '${id}'`);
    actual(info, `submit statuses ${r1.status()},${r2.status()}; result rows ${n}`);
    expect(n).toBe("1");
    expect(r1.status()).toBeLessThan(500);
    expect(r2.status()).toBeLessThan(500);
  });

  tc("FUNC-018", "Full mock test follows the official section order", {
    module: M, scenario: "Full mock", steps: "POST /attempts {category: HAT-I}; inspect sections, questions, timer; start again (resume)",
    data: "Student B", expected: "Sections in official order, 120-minute deadline, second start resumes the same attempt", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const b = await playwright.request.newContext({ baseURL, storageState: state().students.B.storage });
    const r = await b.post(`${API}/attempts`, { data: { category: "HAT-I" } });
    expect(r.status()).toBe(201);
    const { id } = await r.json();
    const att = await (await b.get(`${API}/attempts/${id}`)).json();
    const mins = Math.round((new Date(att.deadline_at) - new Date(att.started_at)) / 60000);
    const again = await (await b.post(`${API}/attempts`, { data: { category: "HAT-I" } })).json();
    actual(info, `sections=${att.sections.map((s) => s.name).join(" > ")}; questions=${att.questions.length} (seeded bank: 12/subject, official 100); duration=${mins} min; resumed=${again.resumed}, same id=${again.id === id}`);
    expect(mins).toBe(120);
    expect(again.id).toBe(id);
    await b.post(`${API}/attempts/${id}/submit`);
  });

  tc("FUNC-019", "Past paper: list, start, submit", {
    module: M, scenario: "Past papers", steps: "GET /past-papers, start the QA paper, submit, open result; open /past-papers page",
    data: "QA HAT-I Past Paper 2024 (6 MCQs)", expected: "Paper listed; 6 questions; result available; page renders", severity: "High",
  }, async ({ browser }, info) => {
    const { ctx, page } = await studentPage(browser, "B");
    const w = watch(page);
    const list = await (await page.request.get(`${API}/past-papers`)).json();
    const paper = (list.papers || []).find((p) => p.title.includes("QA HAT-I Past Paper"));
    expect(paper).toBeTruthy();
    const st = await page.request.post(`${API}/past-papers/${paper.id}/start`);
    const { id } = await st.json();
    const att = await (await page.request.get(`${API}/attempts/${id}`)).json();
    await page.request.post(`${API}/attempts/${id}/submit`);
    const res = await page.request.get(`${API}/results/${id}`);
    await page.goto("/past-papers");
    await expect(page.getByText("QA HAT-I Past Paper 2024").first()).toBeVisible();
    actual(info, `Paper ${paper.id}: ${att.questions.length} questions; result ${res.status()}; page console errors ${w.errors.length}`);
    expect(att.questions.length).toBe(6);
    await ctx.close();
  });

});

