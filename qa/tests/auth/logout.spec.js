const { test, expect, API, PASSWORD, register, login, tc, actual } = require("../fixtures/test-data");
const M = "Logout / Session";

test.describe(M, () => {
  tc("AUTH-040", "Logout successfully (UI)", {
    module: M, scenario: "Sign out", steps: "Log in, use 'Log out' in the sidebar",
    data: "New student", expected: "Redirect to /login; session cookie removed", severity: "High",
  }, async ({ page }, info) => {
    const { body } = await register(page.request);
    await page.request.patch(`${API}/me`, { data: { preferred_category: "HAT-I" } });
    await page.goto("/dashboard");
    await page.getByRole("link", { name: "Log out" }).first().click();
    await page.waitForURL(/\/login/);
    const cookie = (await page.context().cookies()).find((c) => c.name === "qadam_session");
    actual(info, `URL after logout: ${new URL(page.url()).pathname}; cookie present: ${!!cookie}`);
    expect(cookie).toBeUndefined();
    void body;
  });

  tc("AUTH-041", "Protected pages after logout", {
    module: M, scenario: "Access after sign out", steps: "Log out, then open /dashboard, /practice, /admin",
    data: "-", expected: "Each redirects to /login", severity: "High",
  }, async ({ page }, info) => {
    await register(page.request);
    await page.goto("/logout");
    const out = [];
    for (const p of ["/dashboard", "/practice", "/history", "/admin"]) {
      await page.goto(p);
      out.push(`${p}→${new URL(page.url()).pathname}`);
      expect(page.url()).toContain("/login");
    }
    actual(info, out.join(", "));
  });

  tc("AUTH-042", "Browser Back after logout", {
    module: M, scenario: "History navigation", steps: "Open /history, log out, press Back, reload",
    data: "-", expected: "Protected content is not served again after reload; user is sent to /login", severity: "Medium",
  }, async ({ page }, info) => {
    await register(page.request);
    await page.request.patch(`${API}/me`, { data: { preferred_category: "HAT-I" } });
    await page.goto("/history");
    await page.goto("/logout");
    await page.goBack().catch(() => {});
    await page.waitForLoadState("load").catch(() => {});
    // Ask the server for the protected page again (what a reload of the Back page does).
    await page.goto("/history").catch(() => {}); // the redirect to /login can interrupt this navigation
    await page.waitForURL(/\/login/, { timeout: 10000 });
    actual(info, `After Back + reload: ${new URL(page.url()).pathname}`);
    expect(page.url()).toContain("/login");
  });

  tc("AUTH-043", "Old session token is rejected after logout", {
    module: M, scenario: "Server-side session invalidation",
    steps: "Log in, copy the session cookie, log out (UI route /logout and API /auth/logout), call /me with the copied cookie",
    data: "Captured qadam_session JWT", expected: "401: the token no longer works after logout", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const ctx = await playwright.request.newContext({ baseURL });
    const { body } = await register(ctx);
    const token = (await ctx.storageState()).cookies.find((c) => c.name === "qadam_session").value;
    await ctx.post(`${API}/auth/logout`);
    await ctx.get("/logout");
    const replay = await playwright.request.newContext({ baseURL, extraHTTPHeaders: { cookie: `qadam_session=${token}` } });
    const r = await replay.get(`${API}/me`);
    actual(info, `Replayed token after logout → ${r.status()}${r.status() === 200 ? " (still valid until it expires in 7 days)" : ""}`);
    expect(r.status()).toBe(401);
    void body;
  });

  tc("AUTH-044", "Protected API endpoints reject unauthenticated requests", {
    module: M, scenario: "No session", steps: "Call student and admin endpoints without a cookie",
    data: "GET /me, /me/history, /me/overview, /me/mistakes, /admin/stats, POST /practice", expected: "401 for every call", severity: "Critical",
  }, async ({ playwright, baseURL }, info) => {
    const anon = await playwright.request.newContext({ baseURL });
    const calls = [
      ["get", "/me"], ["get", "/me/history"], ["get", "/me/overview"], ["get", "/me/mistakes"],
      ["get", "/admin/stats"], ["get", "/admin/questions"], ["post", "/practice"], ["get", "/memorize/queue"],
    ];
    const out = [];
    for (const [m, p] of calls) {
      const r = await anon[m](`${API}${p}`, m === "post" ? { data: {} } : undefined);
      out.push(`${m.toUpperCase()} ${p}=${r.status()}`);
      expect(r.status()).toBe(401);
    }
    actual(info, out.join(", "));
  });
});
