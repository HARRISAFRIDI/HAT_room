const { test, expect, API, PASSWORD, register, login, state, tc, actual } = require("../fixtures/test-data");
const M = "Security: SQL injection";
const PAYLOADS = ["'", '"', "' OR '1'='1' --", '" OR "1"="1', "admin'--", "' AND '1'='2", "1; SELECT pg_sleep(3)--"];
const LEAK = /syntax error|psycopg|asyncpg|sqlalchemy|SELECT .* FROM|Traceback|postgres/i;

test.describe(M, () => {
  tc("SEC-001", "SQL injection in login email", {
    module: M, scenario: "Login email field", steps: "POST /auth/login with each payload as the email",
    data: PAYLOADS.join(" | "), expected: "422/401, no SQL error text, no session", severity: "Critical",
  }, async ({ request }, info) => {
    const out = [];
    for (const [i, p] of PAYLOADS.entries()) {
      const r = await login(request, p, "x", `10.60.0.${i + 1}`);
      const t = await r.text();
      out.push(`${r.status()}`);
      expect([401, 422]).toContain(r.status());
      expect(t).not.toMatch(LEAK);
    }
    actual(info, `Statuses: ${out.join(",")}; no database errors in responses`);
  });

  tc("SEC-002", "SQL injection in login password (authentication bypass)", {
    module: M, scenario: "Login password field", steps: "POST /auth/login with a real email and each payload as the password",
    data: PAYLOADS.join(" | "), expected: "401 for all, never 200", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const { body } = await register(await playwright.request.newContext({ baseURL }));
    const out = [];
    for (const [i, p] of PAYLOADS.entries()) {
      const ctx = await playwright.request.newContext({ baseURL });
      const r = await login(ctx, body.email, p, `10.61.0.${i + 1}`);
      out.push(r.status());
      expect(r.status()).not.toBe(200);
      expect(await r.text()).not.toMatch(LEAK);
    }
    actual(info, `Statuses: ${out.join(",")}`);
  });

  tc("SEC-003", "SQL injection in signup fields", {
    module: M, scenario: "Register name/city/phone", steps: "Register with payloads in name, city and phone; read /me",
    data: "name=' OR '1'='1' --, city=admin'--, phone='", expected: "Stored as literal text, no error", severity: "High",
  }, async ({ request }, info) => {
    const { res } = await register(request, { full_name: "' OR '1'='1' --", city: "admin'--", phone: "'" });
    expect(res.status()).toBe(201);
    const me = await (await request.get(`${API}/me`)).json();
    expect(me.full_name).toBe("' OR '1'='1' --");
    expect(me.city).toBe("admin'--");
    actual(info, `Stored literally: name="${me.full_name}", city="${me.city}", phone="${me.phone}"`);
  });

  tc("SEC-004", "SQL injection in admin question search", {
    module: M, scenario: "Search q parameter", steps: "GET /admin/questions?q=<payload> as admin; compare with a normal search",
    data: PAYLOADS.join(" | "), expected: "200 with 0 or literal matches; never all rows; no SQL error", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const admin = await playwright.request.newContext({ baseURL, storageState: state().adminStorage });
    const all = (await (await admin.get(`${API}/admin/questions?page_size=1`)).json()).total;
    const out = [];
    for (const p of PAYLOADS) {
      const t0 = Date.now();
      const r = await admin.get(`${API}/admin/questions?page_size=1&q=${encodeURIComponent(p)}`);
      const ms = Date.now() - t0;
      const body = await r.text();
      expect(r.status()).toBe(200);
      expect(body).not.toMatch(LEAK);
      const total = JSON.parse(body).total;
      out.push(`${total}/${all} in ${ms}ms`);
      expect(total).toBeLessThan(all);
      expect(ms).toBeLessThan(2500); // pg_sleep(3) must not run
    }
    actual(info, `Matches per payload: ${out.join(", ")}`);
  });

  tc("SEC-005", "SQL injection in numeric filters and path IDs", {
    module: M, scenario: "Query/path parameters", steps: "Send payloads in exam_id, subject_id, page, question id, category code",
    data: "exam_id=1' OR '1'='1, /admin/questions/1 OR 1=1, /categories/' OR 1=1--/overview", expected: "422/404, no SQL error", severity: "High",
  }, async ({ playwright, baseURL }, info) => {
    const admin = await playwright.request.newContext({ baseURL, storageState: state().adminStorage });
    const urls = [
      `/admin/questions?exam_id=${encodeURIComponent("1' OR '1'='1")}`,
      `/admin/questions?subject_id=${encodeURIComponent("1;--")}`,
      `/admin/questions?page=${encodeURIComponent("1 OR 1=1")}`,
      `/admin/questions/${encodeURIComponent("1 OR 1=1")}`,
      `/categories/${encodeURIComponent("' OR 1=1--")}/overview`,
      `/admin/students?q=${encodeURIComponent("' OR '1'='1")}`,
    ];
    const out = [];
    for (const u of urls) {
      const r = await admin.get(`${API}${u}`);
      const t = await r.text();
      out.push(`${r.status()}`);
      expect(r.status()).toBeLessThan(500);
      expect(t).not.toMatch(LEAK);
    }
    actual(info, `Statuses: ${out.join(",")} (no 5xx, no SQL text)`);
  });

  tc("SEC-006", "SQL injection in profile update", {
    module: M, scenario: "PATCH /me", steps: "Update city and name with payloads; verify other users unaffected",
    data: "city=' OR '1'='1, full_name=x'); --", expected: "Literal values stored for this user only", severity: "High",
  }, async ({ request, playwright, baseURL }, info) => {
    await register(request);
    const r = await request.patch(`${API}/me`, { data: { city: "' OR '1'='1", full_name: "x'); --" } });
    expect(r.ok()).toBe(true);
    const me = await (await request.get(`${API}/me`)).json();
    const b = await playwright.request.newContext({ baseURL, storageState: state().students.B.storage });
    const other = await (await b.get(`${API}/me`)).json();
    actual(info, `This user: city="${me.city}", name="${me.full_name}"; Student B name still "${other.full_name}"`);
    expect(me.city).toBe("' OR '1'='1");
    expect(other.full_name).toBe("QA Student B");
  });

  tc("SEC-007", "Database errors are not exposed", {
    module: M, scenario: "Error disclosure", steps: "Send malformed JSON and wrong types to several endpoints",
    data: "'{bad json', {count:'abc'}", expected: "Clean JSON errors, no stack traces or SQL", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const s = await playwright.request.newContext({ baseURL, storageState: state().students.A.storage });
    const r1 = await s.post(`${API}/practice`, { headers: { "content-type": "application/json" }, data: "{bad json" });
    const r2 = await s.post(`${API}/practice`, { data: { category: "HAT-I", mode: "section", ref_id: "abc", count: "x" } });
    const r3 = await s.get(`${API}/attempts/not-a-uuid`);
    const texts = [await r1.text(), await r2.text(), await r3.text()];
    actual(info, `Statuses ${r1.status()},${r2.status()},${r3.status()}; sample: ${texts[0].slice(0, 90)}`);
    for (const t of texts) expect(t).not.toMatch(LEAK);
    for (const r of [r1, r2, r3]) expect(r.status()).toBeLessThan(500);
  });
});
