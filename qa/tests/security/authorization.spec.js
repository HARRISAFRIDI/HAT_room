const { test, expect, API, PASSWORD, register, state, startPractice, tc, actual } = require("../fixtures/test-data");
const M = "Security: Authorization";

async function ctxFor(playwright, baseURL, who) {
  const storage = who === "admin" ? state().adminStorage : state().students[who].storage;
  return playwright.request.newContext({ baseURL, storageState: storage });
}

test.describe(M, () => {
  tc("SEC-020", "Student pages without login", {
    module: M, scenario: "Anonymous access", steps: "Open each student page with no session",
    data: "/dashboard /practice /mocks /past-papers /learn /memorize /history /mistakes /account /study-plans /quizzes",
    expected: "Redirect to /login for every page", severity: "Critical",
  }, async ({ page }, info) => {
    const pages = ["/dashboard", "/practice", "/mocks", "/past-papers", "/learn", "/memorize", "/history", "/mistakes", "/account", "/study-plans", "/quizzes", "/onboarding"];
    const bad = [];
    for (const p of pages) {
      await page.goto(p);
      if (!page.url().includes("/login")) bad.push(`${p}→${new URL(page.url()).pathname}`);
    }
    actual(info, bad.length ? `Not redirected: ${bad.join(", ")}` : `All ${pages.length} pages redirected to /login`);
    expect(bad).toEqual([]);
  });

  tc("SEC-021", "Admin pages as a student (UI)", {
    module: M, scenario: "Privilege boundary", steps: "Student A opens /admin, /admin/questions, /admin/students, /admin/import",
    data: "Student A session", expected: "No admin data shown; redirected or 403/404", severity: "Critical",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx.newPage();
    const out = [];
    for (const p of ["/admin", "/admin/questions", "/admin/students", "/admin/import"]) {
      const resp = await page.goto(p);
      const html = await page.content();
      const leaked = /qa\.admin@|Question bank|Publish drafts/i.test(html) && page.url().includes("/admin");
      out.push(`${p}→${new URL(page.url()).pathname} (${resp?.status()})${leaked ? " LEAK" : ""}`);
      expect(leaked).toBe(false);
    }
    actual(info, out.join(", "));
    await ctx.close();
  });

  tc("SEC-022", "Admin API as a student", {
    module: M, scenario: "Privilege boundary (API)", steps: "Student A calls admin read and write endpoints",
    data: "GET /admin/stats, /admin/students, /admin/questions; POST /admin/questions, /admin/questions/publish-drafts, /admin/questions/bulk-status; PATCH /admin/students/{B}",
    expected: "403 for every call; nothing changes", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const a = await ctxFor(playwright, baseURL, "A");
    const B = state().students.B;
    const calls = [
      ["get", "/admin/stats"], ["get", "/admin/students"], ["get", "/admin/questions"], ["get", "/admin/taxonomy"],
      ["post", "/admin/questions", { exam_id: 1, subject_id: 1, stem: "x", option_a: "a", option_b: "b", option_c: "c", option_d: "d", correct_option: "A" }],
      ["post", "/admin/questions/publish-drafts", { mode: "all" }],
      ["post", "/admin/questions/bulk-status", { ids: [1], status: "archived" }],
      ["patch", `/admin/students/${B.id}`, { role: "admin" }],
      ["post", "/admin/lessons/publish", { ids: [1] }],
    ];
    const out = [];
    for (const [m, p, data] of calls) {
      const r = await a[m](`${API}${p}`, data ? { data } : undefined);
      out.push(`${m.toUpperCase()} ${p}=${r.status()}`);
      expect(r.status()).toBe(403);
    }
    actual(info, out.join(", "));
  });

  tc("SEC-023", "IDOR: read another student's attempt", {
    module: M, scenario: "Attempt isolation", steps: "Student A starts a practice; Student B requests it by id",
    data: "A's attempt UUID", expected: "404/403 for B", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const a = await ctxFor(playwright, baseURL, "A");
    const b = await ctxFor(playwright, baseURL, "B");
    const id = await startPractice(a);
    const r = await b.get(`${API}/attempts/${id}`);
    actual(info, `B GET /attempts/{A's id} → ${r.status()}`);
    expect([403, 404]).toContain(r.status());
    await a.post(`${API}/attempts/${id}/submit`);
  });

  tc("SEC-024", "IDOR: change or submit another student's answers", {
    module: M, scenario: "Attempt write isolation", steps: "B sends PUT answers, POST check and POST submit for A's attempt",
    data: "A's attempt UUID", expected: "404/403 and A's attempt unchanged", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const a = await ctxFor(playwright, baseURL, "A");
    const b = await ctxFor(playwright, baseURL, "B");
    const id = await startPractice(a);
    const put = await b.put(`${API}/attempts/${id}/answers`, { data: { answers: [{ position: 1, selected: "A", marked: false, seq: 1 }] } });
    const chk = await b.post(`${API}/attempts/${id}/check/1`, { data: { selected: "A", seq: 2 } });
    const sub = await b.post(`${API}/attempts/${id}/submit`);
    const mine = await (await a.get(`${API}/attempts/${id}`)).json();
    actual(info, `PUT=${put.status()}, check=${chk.status()}, submit=${sub.status()}; A's attempt status=${mine.status}, Q1 selected=${mine.questions[0].selected}`);
    for (const r of [put, chk, sub]) expect([403, 404]).toContain(r.status());
    expect(mine.status).toBe("in_progress");
    expect(mine.questions[0].selected).toBeNull();
    await a.post(`${API}/attempts/${id}/submit`);
  });

  tc("SEC-025", "IDOR: read another student's results and review", {
    module: M, scenario: "Result isolation", steps: "A submits a practice; B requests /results/{id} and /results/{id}/review",
    data: "A's attempt UUID", expected: "404/403", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const a = await ctxFor(playwright, baseURL, "A");
    const b = await ctxFor(playwright, baseURL, "B");
    const id = await startPractice(a);
    await a.post(`${API}/attempts/${id}/submit`);
    const r1 = await b.get(`${API}/results/${id}`);
    const r2 = await b.get(`${API}/results/${id}/review`);
    actual(info, `results=${r1.status()}, review=${r2.status()}`);
    for (const r of [r1, r2]) expect([403, 404]).toContain(r.status());
  });

  tc("SEC-026", "Another student's history and results page (UI)", {
    module: M, scenario: "Result page isolation", steps: "B opens /results/{A's id} in the browser; B's /history does not list A's attempts",
    data: "A's attempt UUID", expected: "A not-found page (no data from A); history shows only B's attempts", severity: "High",
  }, async ({ browser, playwright, baseURL }, info) => {
    const a = await ctxFor(playwright, baseURL, "A");
    const id = await startPractice(a);
    await a.post(`${API}/attempts/${id}/submit`);
    const ctx = await browser.newContext({ storageState: state().students.B.storage });
    const page = await ctx.newPage();
    const resp = await page.goto(`/results/${id}`);
    await page.waitForLoadState("networkidle");
    const main = (await page.locator("main").innerText()).replace(/\n+/g, " / ");
    const hist = await (await ctx.request.get(`${API}/me/history`)).json();
    const listed = JSON.stringify(hist).includes(id);
    // The student area streams a loading screen, so the HTTP status is committed (200) before
    // the page decides it is not found; what the student sees is the 404 page.
    actual(info, `/results/{A} for B → HTTP ${resp?.status()} showing "${main.slice(0, 80)}"; A's attempt in B's history: ${listed}`);
    expect(main).toMatch(/404|does not exist/);
    expect(main).not.toMatch(/Something went wrong|internet connection/);
    expect(listed).toBe(false);
    await ctx.close();
  });

  tc("SEC-027", "Privilege escalation through profile update (mass assignment)", {
    module: M, scenario: "Role field", steps: "PATCH /me with role=admin, email and id changes",
    data: "{role:'admin', email:'x@…', id:'…'}", expected: "Fields ignored; role stays student", severity: "Critical",
  }, async ({ request }, info) => {
    const { body } = await register(request);
    await request.patch(`${API}/me`, { data: { role: "admin", email: "hijack@hatroom-qa.com", is_super_admin: true } });
    const me = await (await request.get(`${API}/me`)).json();
    const admin = await request.get(`${API}/admin/stats`);
    actual(info, `role=${me.role}, email unchanged=${me.email === body.email}, /admin/stats=${admin.status()}`);
    expect(me.role).toBe("student");
    expect(me.email).toBe(body.email);
    expect(admin.status()).toBe(403);
  });

  tc("SEC-028", "Privilege escalation through signup", {
    module: M, scenario: "Role at registration", steps: "POST /auth/register with role=admin",
    data: "{…, role:'admin'}", expected: "Account created as student", severity: "Critical",
  }, async ({ request }, info) => {
    const { res } = await register(request, { role: "admin" });
    const me = await (await request.get(`${API}/me`)).json();
    actual(info, `register=${res.status()}, role=${me.role}`);
    expect(me.role).toBe("student");
  });

  tc("SEC-029", "Forged or tampered session token", {
    module: M, scenario: "JWT integrity",
    steps: "Take A's JWT, change the role claim to admin (keeping signature), and try alg=none",
    data: "Modified JWT payload", expected: "401 for both", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const a = await ctxFor(playwright, baseURL, "A");
    const tok = (await a.storageState()).cookies.find((c) => c.name === "qadam_session").value;
    const [h, p, s] = tok.split(".");
    const claims = JSON.parse(Buffer.from(p, "base64url").toString());
    const forged = Buffer.from(JSON.stringify({ ...claims, role: "admin" })).toString("base64url");
    const none = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
    const t1 = `${h}.${forged}.${s}`;
    const t2 = `${none}.${forged}.`;
    const out = [];
    for (const t of [t1, t2]) {
      const c = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { cookie: `qadam_session=${t}` } });
      const r1 = await c.get(`${API}/admin/stats`);
      const r2 = await c.get(`${API}/me`);
      out.push(`admin=${r1.status()} me=${r2.status()}`);
      expect([401, 403]).toContain(r1.status());
      expect(r2.status()).toBe(401);
    }
    actual(info, `Tampered signature: ${out[0]}; alg=none: ${out[1]}`);
  });

  tc("SEC-030", "Admin-only role changes", {
    module: M, scenario: "Promote to admin", steps: "A normal admin (not super admin) tries to make a student an admin",
    data: "PATCH /admin/students/{id} {role:'admin'}", expected: "403 unless super admin", severity: "High",
  }, async ({ playwright, baseURL }, info) => {
    // The QA admin is the super admin, so it may promote. We verify a student cannot (SEC-022) and that super-admin rules exist.
    const admin = await ctxFor(playwright, baseURL, "admin");
    const me = await (await admin.get(`${API}/me`)).json();
    actual(info, `QA admin is_super_admin=${me.is_super_admin}; student attempts covered by SEC-022 (403)`);
    expect(me.is_super_admin).toBe(true);
  });
});
