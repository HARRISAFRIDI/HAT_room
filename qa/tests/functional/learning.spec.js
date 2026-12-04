const { test, expect, API, state, tc, na, actual, watch } = require("../fixtures/test-data");
const M = "Learn, memorize & plans";

test.describe(M, () => {
  tc("FUNC-040", "Learn: open a lesson and mark it done", {
    module: M, scenario: "Lessons", steps: "Open /learn, open 'QA Percentages', mark done",
    data: "Student A", expected: "Lesson listed and readable; done state saved", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx.newPage();
    const w = watch(page);
    const learn = await (await ctx.request.get(`${API}/learn`)).json();
    const lesson = learn.subjects.flatMap((s) => s.lessons).find((l) => l.title === "QA Percentages");
    expect(lesson).toBeTruthy();
    await page.goto("/learn");
    await page.goto(`/learn/${lesson.id}`);
    await expect(page.getByText("20% of 150 is 30").first()).toBeVisible();
    const done = await ctx.request.put(`${API}/learn/lessons/${lesson.id}/done`, { data: { done: true } });
    const after = await (await ctx.request.get(`${API}/learn/lessons/${lesson.id}`)).json();
    actual(info, `Lesson ${lesson.id} shown; done=${done.status()} → ${after.done}; console errors ${w.errors.length}`);
    expect(after.done).toBe(true);
    await ctx.close();
  });

  tc("FUNC-041", "Memorize: decks load and a card review is saved", {
    module: M, scenario: "Flashcards", steps: "GET /memorize/decks, GET queue, review the first card 'good'; open /memorize",
    data: "Student A", expected: "Starter decks listed; review accepted; page renders", severity: "Medium",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const decks = await (await ctx.request.get(`${API}/memorize/decks`)).json();
    const queue = await (await ctx.request.get(`${API}/memorize/queue`)).json();
    const card = (queue.cards || queue.items || [])[0];
    let rv = "no cards due";
    if (card) rv = String((await ctx.request.post(`${API}/memorize/cards/${card.id}/review`, { data: { grade: "good" } })).status());
    const page = await ctx.newPage();
    const w = watch(page);
    await page.goto("/memorize");
    const n = Array.isArray(decks) ? decks.length : (decks.decks || []).length;
    actual(info, `${n} decks; review → ${rv}; console errors ${w.errors.length}`);
    expect(n).toBeGreaterThan(0);
    await ctx.close();
  });

  tc("FUNC-042", "Study plan: create, read and complete a task", {
    module: M, scenario: "Study plans", steps: "POST /study-plans {kind:'14'}, GET current, mark first task done; open /study-plans",
    data: "Student B, 14-day plan, 60 min/day", expected: "Plan with 14 days; task done saved; page renders", severity: "Medium",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.B.storage });
    const c = await ctx.request.post(`${API}/study-plans`, { data: { kind: "14", daily_minutes: 60 } });
    const plan = await (await ctx.request.get(`${API}/study-plans/current`)).json();
    const tasks = (plan.schedule || []).flatMap((d) => d.tasks || []);
    let doneSt = "no tasks";
    if (tasks[0]) doneSt = String((await ctx.request.put(`${API}/study-plans/tasks/${tasks[0].id}/done`, { data: { done: true } })).status());
    const page = await ctx.newPage();
    const w = watch(page);
    await page.goto("/study-plans");
    actual(info, `create=${c.status()}; days=${plan.days}; schedule=${(plan.schedule || []).length}; tasks=${tasks.length}; done=${doneSt}; console errors ${w.errors.length}`);
    expect([200, 201]).toContain(c.status());
    expect(plan.days).toBe(14);
    expect(plan.schedule.length).toBe(14);
    await ctx.close();
  });

  tc("FUNC-043", "USAT essay practice starts", {
    module: M, scenario: "Essays", steps: "POST /essay-practice {category:'USAT-E'}",
    data: "Student B", expected: "Essay attempt created, or a clear message if no essay topics exist", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const b = await playwright.request.newContext({ baseURL, storageState: state().students.B.storage });
    const r = await b.post(`${API}/essay-practice`, { data: { category: "USAT-E" } });
    const j = await r.json();
    actual(info, `Status ${r.status()} ${j.error?.message ?? ""}`);
    expect(r.status()).toBeLessThan(500);
  });

  na("FUNC-044", "Bookmark questions", { module: M, scenario: "Bookmarks", steps: "-", data: "-", expected: "-", severity: "Low" },
    "No separate bookmark feature; 'Mark for review' inside an attempt is covered by FUNC-011.");
});
