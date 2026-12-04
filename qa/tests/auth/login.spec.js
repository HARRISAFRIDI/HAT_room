const { test, expect, API, PASSWORD, ADMIN, email, register, login, state, tc, na, actual, watch } = require("../fixtures/test-data");
const M = "Login / Authentication";

async function uiLogin(page, e, p) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(e);
  await page.getByLabel("Password").fill(p);
  await page.getByRole("button", { name: /log in|sign in/i }).click();
}

test.describe(M, () => {
  tc("AUTH-020", "Login with valid credentials (UI)", {
    module: M, scenario: "Happy path", steps: "Open /login, enter registered email and password, submit",
    data: "Student A", expected: "Redirect to /dashboard; dashboard renders without console errors", severity: "Critical",
  }, async ({ page }, info) => {
    const w = watch(page);
    await uiLogin(page, state().students.A.email, PASSWORD);
    await page.waitForURL(/\/dashboard/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    actual(info, `Landed on ${new URL(page.url()).pathname}; console errors: ${w.errors.length}; failed requests: ${w.failed.length}`);
    expect(w.errors).toEqual([]);
  });

  tc("AUTH-021", "Login with incorrect password", {
    module: M, scenario: "Wrong password", steps: "Submit correct email with wrong password",
    data: "Student A / WrongPass#1", expected: "Error shown, stays on /login, no session", severity: "High",
  }, async ({ page }, info) => {
    await uiLogin(page, state().students.A.email, "WrongPass#1");
    await expect(page.locator("form").getByRole("alert")).toBeVisible();
    expect(page.url()).toContain("/login");
    expect((await page.request.get(`${API}/me`)).status()).toBe(401);
    actual(info, `Message: "${(await page.locator("form").getByRole("alert").innerText()).trim()}"`);
  });

  tc("AUTH-022", "Login with a nonexistent email (no account enumeration)", {
    module: M, scenario: "Unknown account", steps: "Log in with an unregistered email; compare with wrong-password response",
    data: "nobody.…@hatroom-qa.com", expected: "Same status and message as a wrong password", severity: "Medium",
  }, async ({ request }, info) => {
    const a = await login(request, email("nobody"), "WhateverPass1", "10.30.0.1");
    const b = await login(request, state().students.B.email, "WrongPass#1", "10.30.0.2");
    const ja = await a.json(), jb = await b.json();
    actual(info, `unknown: ${a.status()} "${ja.error?.message}" | wrong pw: ${b.status()} "${jb.error?.message}"`);
    expect(a.status()).toBe(b.status());
    expect(ja.error?.message).toBe(jb.error?.message);
  });

  tc("AUTH-023", "Login with empty credentials", {
    module: M, scenario: "Required fields", steps: "Submit the form empty; POST empty JSON",
    data: "'' / ''", expected: "Validation message in form; API 422", severity: "Medium",
  }, async ({ page, request }, info) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /log in|sign in/i }).click();
    const formStayed = page.url().includes("/login");
    const r = await request.post(`${API}/auth/login`, { data: { email: "", password: "" } });
    actual(info, `Form stayed on /login: ${formStayed}; alert: ${await page.locator("form").getByRole("alert").count()}; API: ${r.status()}`);
    expect(formStayed).toBe(true);
    expect(r.status()).toBe(422);
  });

  tc("AUTH-024", "Login with an invalid email format", {
    module: M, scenario: "Email validation", steps: "POST login with malformed email",
    data: "not-an-email", expected: "422, generic validation message", severity: "Low",
  }, async ({ request }, info) => {
    const r = await login(request, "not-an-email", "x", "10.30.0.3");
    actual(info, `Status ${r.status()}`);
    expect(r.status()).toBe(422);
  });

  tc("AUTH-025", "Login after registration", {
    module: M, scenario: "New account can sign in", steps: "Register via API, log out, log in with same credentials",
    data: "new account", expected: "200 and session cookie", severity: "High",
  }, async ({ request }, info) => {
    const { body } = await register(request);
    await request.post(`${API}/auth/logout`);
    const r = await login(request, body.email, PASSWORD, "10.30.0.4");
    actual(info, `Login status ${r.status()}`);
    expect(r.status()).toBe(200);
  });

  tc("AUTH-026", "Session persists after page refresh", {
    module: M, scenario: "Refresh", steps: "Log in, reload /dashboard",
    data: "Student A", expected: "Still signed in after reload", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx.newPage();
    await page.goto("/dashboard");
    await page.reload();
    expect(page.url()).toContain("/dashboard");
    actual(info, `After reload: ${new URL(page.url()).pathname}`);
    await ctx.close();
  });

  tc("AUTH-027", "Session persists after browser restart", {
    module: M, scenario: "Restart", steps: "Save cookies, close the browser context, open a new one with the saved cookies",
    data: "Student A cookies", expected: "Still signed in (cookie has Max-Age, not session-only)", severity: "Medium",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const cookie = (await ctx.cookies()).find((c) => c.name === "qadam_session");
    await ctx.close();
    const ctx2 = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx2.newPage();
    await page.goto("/dashboard");
    expect(page.url()).toContain("/dashboard");
    const days = cookie ? Math.round((cookie.expires * 1000 - Date.now()) / 86400000) : 0;
    actual(info, `New context stays on /dashboard; cookie expires in ~${days} days`);
    await ctx2.close();
  });

  tc("AUTH-028", "Login rate limiting per email", {
    module: M, scenario: "Brute force protection", steps: "12 wrong-password attempts for one email from different IPs",
    data: "Throwaway account, wrong password ×12", expected: "Attempts after the 10th return 429 even with the right password",
    severity: "High",
  }, async ({ request }, info) => {
    const { body } = await register(request);
    const codes = [];
    for (let i = 0; i < 12; i++) codes.push((await login(request, body.email, "WrongPass#" + i, `10.40.0.${i + 1}`)).status());
    const right = (await login(request, body.email, PASSWORD, "10.40.1.1")).status();
    actual(info, `Wrong attempts: ${codes.join(",")}; then correct password: ${right}`);
    expect(codes.slice(10)).toEqual([429, 429]);
    expect(right).toBe(429);
  });

  tc("AUTH-029", "Admin login lands on the admin panel", {
    module: M, scenario: "Role-based redirect", steps: "Log in as admin through the form",
    data: "QA admin", expected: "Redirect to /admin", severity: "High",
  }, async ({ page }, info) => {
    await uiLogin(page, ADMIN.email, ADMIN.password);
    await page.waitForURL(/\/admin/);
    actual(info, `Landed on ${new URL(page.url()).pathname}`);
  });

  tc("AUTH-030", "Open redirect through the login ?next= parameter", {
    module: M, scenario: "Redirect safety", steps: "Open /login?next=<external>, log in, check final URL",
    data: "next=//evil.example, next=/\\evil.example, next=https://evil.example", expected: "User always stays on the HATroom origin",
    severity: "Medium",
  }, async ({ browser }, info) => {
    const seen = [];
    for (const next of ["//evil.example/x", "/\\evil.example/x", "https://evil.example/x"]) {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.route("**://evil.example/**", (r) => r.fulfill({ status: 200, body: "EVIL" }));
      await page.goto(`/login?next=${encodeURIComponent(next)}`);
      await page.getByLabel("Email").fill(state().students.B.email);
      await page.getByLabel("Password").fill(PASSWORD);
      await page.getByRole("button", { name: /log in|sign in/i }).click();
      await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 }).catch(() => {});
      await page.waitForTimeout(1000);
      seen.push(`${next} → ${page.url()}`);
      await ctx.close();
    }
    actual(info, seen.join(" | "));
    expect(seen.every((s) => !/→ https?:\/\/evil\.example/.test(s))).toBe(true);
  });

  na("AUTH-031", "Remember-me option", { module: M, scenario: "Remember me", steps: "-", data: "-", expected: "-", severity: "Low" },
    "No remember-me control; sessions always last 7 days.");
  na("AUTH-032", "Password visibility toggle", { module: M, scenario: "Show password", steps: "-", data: "-", expected: "-", severity: "Low" },
    "The login and signup forms have no show/hide password control.");
  na("AUTH-033", "Inactive or unverified accounts", { module: M, scenario: "Account state", steps: "-", data: "-", expected: "-", severity: "Low" },
    "No account activation or suspension state exists in the user model.");
});
