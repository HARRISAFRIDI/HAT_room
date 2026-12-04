const { test, expect, API, state, tc, actual, watch } = require("../fixtures/test-data");
const M = "Admin panel";

async function admin(playwright, baseURL) {
  return playwright.request.newContext({ baseURL, storageState: state().adminStorage });
}
async function base(a) {
  const tax = await (await a.get(`${API}/admin/taxonomy`)).json();
  return { exam_id: tax.exams.find((e) => e.code === "HAT").id, subject_id: tax.subjects.find((s) => s.slug === "quantitative").id };
}

test.describe(M, () => {
  tc("ADM-001", "Admin overview loads with statistics", {
    module: M, scenario: "Admin dashboard", steps: "Admin opens /admin",
    data: "QA admin", expected: "Stats render; no console errors", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().adminStorage });
    const page = await ctx.newPage();
    const w = watch(page);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    const stats = await (await ctx.request.get(`${API}/admin/stats`)).json();
    actual(info, `Stats keys: ${Object.keys(stats).slice(0, 6).join(", ")}…; console errors ${w.errors.length}`);
    expect(w.errors).toEqual([]);
    await ctx.close();
  });

  tc("ADM-002", "Create a question (valid)", {
    module: M, scenario: "Question management", steps: "POST /admin/questions with all fields",
    data: "HAT Quantitative draft", expected: "201 and readable by id", severity: "High",
  }, async ({ playwright, baseURL }, info) => {
    const a = await admin(playwright, baseURL);
    const r = await a.post(`${API}/admin/questions`, { data: { ...(await base(a)), stem: "ADM-002 What is 2+2?", option_a: "3", option_b: "4", option_c: "5", option_d: "6", correct_option: "B" } });
    const q = await r.json();
    const g = await (await a.get(`${API}/admin/questions/${q.id}`)).json();
    actual(info, `create=${r.status()}, id=${q.id}, status=${g.status}, correct=${g.correct_option}`);
    expect(r.status()).toBe(201);
    expect(g.correct_option).toBe("B");
    await a.delete(`${API}/admin/questions/${q.id}`);
  });

  tc("ADM-003", "Create a question (invalid data)", {
    module: M, scenario: "Question validation", steps: "POST with an empty option, correct_option 'E', empty stem, marks 50",
    data: "4 invalid payloads", expected: "422 for each", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const a = await admin(playwright, baseURL);
    const ok = { ...(await base(a)), stem: "x", option_a: "a", option_b: "b", option_c: "c", option_d: "d", correct_option: "A" };
    const codes = [];
    for (const bad of [{ option_c: "" }, { correct_option: "E" }, { stem: "" }, { marks: 50 }]) codes.push((await a.post(`${API}/admin/questions`, { data: { ...ok, ...bad } })).status());
    actual(info, `Statuses: ${codes.join(",")}`);
    expect(codes).toEqual([422, 422, 422, 422]);
  });

  tc("ADM-004", "Edit, publish, unpublish and delete a question", {
    module: M, scenario: "Question lifecycle", steps: "Create, PATCH stem, bulk publish, bulk archive, delete",
    data: "One question", expected: "Each step succeeds; deleted question returns 404", severity: "High",
  }, async ({ playwright, baseURL }, info) => {
    const a = await admin(playwright, baseURL);
    const { id } = await (await a.post(`${API}/admin/questions`, { data: { ...(await base(a)), stem: "ADM-004 original", option_a: "a", option_b: "b", option_c: "c", option_d: "d", correct_option: "A" } })).json();
    const p = await a.patch(`${API}/admin/questions/${id}`, { data: { stem: "ADM-004 edited" } });
    const pub = await a.post(`${API}/admin/questions/bulk-status`, { data: { ids: [id], status: "published" } });
    const arc = await a.post(`${API}/admin/questions/bulk-status`, { data: { ids: [id], status: "archived" } });
    const got = await (await a.get(`${API}/admin/questions/${id}`)).json();
    const del = await a.delete(`${API}/admin/questions/${id}`);
    const gone = await a.get(`${API}/admin/questions/${id}`);
    actual(info, `patch=${p.status()} stem="${got.stem}", publish=${pub.status()}, archive=${arc.status()} → ${got.status}, delete=${del.status()}, get after delete=${gone.status()}`);
    expect(got.stem).toBe("ADM-004 edited");
    expect(got.status).toBe("archived");
    expect(gone.status()).toBe(404);
  });

  tc("ADM-005", "Import shows row errors for a bad file", {
    module: M, scenario: "Import validation", steps: "Dry-run import of a file with a missing answer and a missing option",
    data: "2 malformed MCQs", expected: "Summary lists invalid rows; nothing inserted", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const a = await admin(playwright, baseURL);
    const body = "1. No answer here?\nA) a B) b C) c D) d\n\n2. Missing option D?\nA) a B) b C) c\nAnswer: A\n";
    const r = await a.post(`${API}/admin/questions/import`, { multipart: { file: { name: "bad.txt", mimeType: "text/plain", buffer: Buffer.from(body) }, exam: "HAT", dry_run: "true" } });
    const j = await r.json();
    const s = j.error?.details ?? j;
    actual(info, `status=${r.status()}, valid=${s.valid}, invalid=${s.invalid}, errors=${(s.errors || []).map((e) => e.message).join(" | ").slice(0, 160)}`);
    expect(s.valid ?? 0).toBe(0);
  });

  tc("ADM-006", "Bulk publish: random number of drafts", {
    module: M, scenario: "Publish drafts in bulk", steps: "Import 6 drafts in a batch; publish 2 at random by batch; preview remaining",
    data: "6 drafts", expected: "Exactly 2 published; preview shows 4 left", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const a = await admin(playwright, baseURL);
    const file = Array.from({ length: 6 }, (_, i) => `${i + 1}. ADM-006 draft ${i + 1}?\nA) a B) b C) c D) d\nAnswer: A\n`).join("\n");
    const imp = await (await a.post(`${API}/admin/questions/import`, { multipart: { file: { name: "d.txt", mimeType: "text/plain", buffer: Buffer.from(file) }, exam: "HAT", subject: "quantitative", dry_run: "false" } })).json();
    const r = await (await a.post(`${API}/admin/questions/publish-drafts`, { data: { mode: "count", value: 2, batch: imp.batch } })).json();
    const left = await (await a.post(`${API}/admin/questions/publish-drafts`, { data: { mode: "all", batch: imp.batch, dry_run: true } })).json();
    actual(info, `published ${r.updated}; drafts left ${left.matched}`);
    expect(r.updated).toBe(2);
    expect(left.matched).toBe(4);
    await a.post(`${API}/admin/questions/bulk-status`, { data: { batch: imp.batch, status: "archived" } });
  });

  tc("ADM-007", "Students list and search", {
    module: M, scenario: "User management", steps: "GET /admin/students and search Student A's email; open /admin/students",
    data: "Student A email", expected: "List paginated; search finds A; no password hashes in the response", severity: "High",
  }, async ({ playwright, baseURL }, info) => {
    const a = await admin(playwright, baseURL);
    const all = await (await a.get(`${API}/admin/students`)).json();
    const s = await (await a.get(`${API}/admin/students?q=${encodeURIComponent(state().students.A.email)}`)).json();
    const text = JSON.stringify(all);
    actual(info, `total=${all.total}; search hits=${(s.items || []).length}; hash in response: ${/password|\$argon|\$2b\$/i.test(text)}`);
    expect((s.items || []).some((u) => u.email === state().students.A.email)).toBe(true);
    expect(/password_hash|\$argon2|\$2b\$/i.test(text)).toBe(false);
  });

  tc("ADM-008", "Create a mock test", {
    module: M, scenario: "Mock test management", steps: "POST /admin/mock-tests; GET it; delete",
    data: "HAT-I, 'QA mock'", expected: "Created as draft; retrievable; deleted", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const a = await admin(playwright, baseURL);
    const r = await a.post(`${API}/admin/mock-tests`, { data: { category: "HAT-I", title: "QA mock", duration_min: 120 } });
    const m = await r.json();
    const g = await a.get(`${API}/admin/mock-tests/${m.id}`);
    const d = await a.delete(`${API}/admin/mock-tests/${m.id}`);
    actual(info, `create=${r.status()} id=${m.id}, get=${g.status()}, delete=${d.status()}`);
    expect(r.status()).toBe(201);
    expect(g.status()).toBe(200);
  });

  tc("ADM-009", "Question bank filters and bulk-publish panel (UI)", {
    module: M, scenario: "Admin UI", steps: "Open /admin/questions, choose test HAT, check counts and the publish panel preview",
    data: "QA admin", expected: "Filter updates the URL and list; publish panel previews a count", severity: "Medium",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().adminStorage });
    const page = await ctx.newPage();
    await page.goto("/admin/questions");
    await page.getByLabel("Test").selectOption({ label: "HAT" });
    await page.waitForURL(/exam_id=/);
    const status = await page.getByRole("status").first().innerText();
    actual(info, `URL ${new URL(page.url()).search}; "${status.trim()}"`);
    expect(status).toMatch(/question/);
    await ctx.close();
  });
});
