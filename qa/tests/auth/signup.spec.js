const { test, expect, API, PASSWORD, email, register, login, tc, na, actual, watch } = require("../fixtures/test-data");

const M = "Signup / Registration";

test.describe(M, () => {
  tc("AUTH-001", "Signup with valid information (UI)", {
    module: M, scenario: "Valid registration through the form",
    steps: "Open /register; fill name, email, password, confirm, exam; submit",
    data: "QA UI Student / unique email / QaStudent#2026 / HAT",
    expected: "Account created, user redirected to onboarding, session established",
    severity: "Critical",
  }, async ({ page }, info) => {
    const w = watch(page);
    const e = email("ui");
    await page.goto("/register");
    await page.getByLabel("Full name").fill("QA UI Student");
    await page.getByLabel("Email").fill(e);
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByLabel("Confirm password").fill(PASSWORD);
    await page.getByLabel("I am preparing for").selectOption("HAT");
    await page.getByRole("button", { name: /create|sign up|register/i }).click();
    await page.waitForURL(/\/onboarding/, { timeout: 15000 });
    const me = await page.request.get(`${API}/me`);
    expect(me.status()).toBe(200);
    expect((await me.json()).email).toBe(e);
    actual(info, `Redirected to ${new URL(page.url()).pathname}; /me returned the new user. Console errors: ${w.errors.length}`);
  });

  tc("AUTH-002", "Signup with an existing email", {
    module: M, scenario: "Duplicate registration", steps: "Register an email, then register it again",
    data: "Same email twice", expected: "Second attempt rejected with a clear message (409/400), no second account",
    severity: "High",
  }, async ({ request }, info) => {
    const { body } = await register(request);
    const again = await register(request, { email: body.email });
    expect([400, 409]).toContain(again.res.status());
    const j = await again.res.json();
    actual(info, `Status ${again.res.status()}: "${j.error?.message}"`);
  });

  tc("AUTH-003", "Signup with an email that differs only in letter case", {
    module: M, scenario: "Duplicate by case", steps: "Register lower-case email, then the same email in upper case",
    data: "qa.case.x@… then QA.CASE.X@…", expected: "Treated as the same account and rejected",
    severity: "Medium",
  }, async ({ request }, info) => {
    const { body } = await register(request);
    const again = await register(request, { email: body.email.toUpperCase() });
    actual(info, `Upper-case duplicate returned ${again.res.status()}`);
    expect([400, 409]).toContain(again.res.status());
  });

  tc("AUTH-004", "Signup with an invalid email format", {
    module: M, scenario: "Email validation", steps: "POST /auth/register with malformed emails; also submit form",
    data: "plainaddress, a@b, @x.com, a b@c.com", expected: "422 validation error; form shows an error and stays on page",
    severity: "Medium",
  }, async ({ request, page }, info) => {
    const results = [];
    for (const bad of ["plainaddress", "a@b", "@x.com", "a b@c.com"]) {
      const { res } = await register(request, { email: bad });
      results.push(`${bad}=${res.status()}`);
      expect(res.status()).toBe(422);
    }
    await page.goto("/register");
    await page.getByLabel("Full name").fill("QA Bad Email");
    await page.getByLabel("Email").fill("not-an-email");
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByLabel("Confirm password").fill(PASSWORD);
    await page.getByRole("button", { name: /create|sign up|register/i }).click();
    await expect(page.locator("form").getByRole("alert")).toBeVisible();
    expect(page.url()).toContain("/register");
    actual(info, `API: ${results.join(", ")}. Form message: "${(await page.locator("form").getByRole("alert").innerText()).trim()}"`);
  });

  tc("AUTH-005", "Signup with empty email / empty password / missing name", {
    module: M, scenario: "Required fields", steps: "POST register omitting each required field",
    data: "email='', password='', full_name missing", expected: "422 for each, no account created",
    severity: "Medium",
  }, async ({ request }, info) => {
    const a = (await register(request, { email: "" })).res.status();
    const b = (await register(request, { password: "" })).res.status();
    const c = (await register(request, { full_name: undefined })).res.status();
    actual(info, `empty email=${a}, empty password=${b}, missing name=${c}`);
    expect([a, b, c]).toEqual([422, 422, 422]);
  });

  tc("AUTH-006", "Signup with a short (weak) password", {
    module: M, scenario: "Minimum length", steps: "Register with 7-character password via API and via form",
    data: "Abc12!x", expected: "Rejected with 'at least 8 characters'",
    severity: "Medium",
  }, async ({ request, page }, info) => {
    const { res } = await register(request, { password: "Abc12!x" });
    expect(res.status()).toBe(422);
    await page.goto("/register");
    await page.getByLabel("Full name").fill("QA Short");
    await page.getByLabel("Email").fill(email());
    await page.getByLabel("Password", { exact: true }).fill("short1");
    await page.getByLabel("Confirm password").fill("short1");
    await page.getByRole("button", { name: /create|sign up|register/i }).click();
    await expect(page.locator("form").getByRole("alert")).toContainText(/8 characters/);
    actual(info, `API 422; form shows "${(await page.locator("form").getByRole("alert").innerText()).trim()}"`);
  });

  tc("AUTH-007", "Signup with a common, easily guessed password", {
    module: M, scenario: "Password strength policy", steps: "Register with 'password' and '12345678'",
    data: "password, 12345678", expected: "Common passwords rejected (OWASP ASVS 2.1.7)",
    severity: "Low",
  }, async ({ request }, info) => {
    const a = (await register(request, { password: "password" })).res.status();
    const b = (await register(request, { password: "12345678" })).res.status();
    actual(info, `'password' → ${a}, '12345678' → ${b}`);
    expect(a, "common password should be refused").not.toBe(201);
    expect(b, "common password should be refused").not.toBe(201);
  });

  tc("AUTH-008", "Signup with mismatched password confirmation", {
    module: M, scenario: "Confirm password", steps: "Fill different password and confirmation, submit",
    data: "QaStudent#2026 / QaStudent#2027", expected: "'Passwords do not match' and no request sent",
    severity: "Medium",
  }, async ({ page }, info) => {
    let posted = false;
    page.on("request", (r) => r.url().includes("/auth/register") && (posted = true));
    await page.goto("/register");
    await page.getByLabel("Full name").fill("QA Mismatch");
    await page.getByLabel("Email").fill(email());
    await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
    await page.getByLabel("Confirm password").fill(PASSWORD + "x");
    await page.getByRole("button", { name: /create|sign up|register/i }).click();
    await expect(page.locator("form").getByRole("alert")).toContainText(/do not match/i);
    expect(posted).toBe(false);
    actual(info, "Message 'Passwords do not match.' shown; no register request sent");
  });

  tc("AUTH-009", "Signup with extremely long input", {
    module: M, scenario: "Length limits", steps: "Register with 5,000-char name, 300-char email, 200-char password",
    data: "'A'×5000, long email, 'p'×200", expected: "422 validation, never a 500",
    severity: "Medium",
  }, async ({ request }, info) => {
    const a = (await register(request, { full_name: "A".repeat(5000) })).res.status();
    const b = (await register(request, { email: "a".repeat(290) + "@hatroom-qa.com" })).res.status();
    const c = (await register(request, { password: "p".repeat(200) })).res.status();
    actual(info, `name=${a}, email=${b}, password=${c}`);
    for (const s of [a, b, c]) expect(s).toBe(422);
  });

  tc("AUTH-010", "Signup with spaces before and after the email", {
    module: M, scenario: "Input normalisation", steps: "Register '  user@…  ' via API, then log in with the trimmed email",
    data: "'  qa.trim.x@hatroom-qa.com  '", expected: "Email trimmed (or rejected cleanly); login with trimmed email works if created",
    severity: "Low",
  }, async ({ request }, info) => {
    const e = email("trim");
    const { res } = await register(request, { email: `  ${e}  ` });
    let msg = `register → ${res.status()}`;
    if (res.status() === 201) {
      const l = await login(request, e, PASSWORD, "10.9.9.9");
      msg += `; login with trimmed email → ${l.status()}`;
      expect(l.status()).toBe(200);
    } else expect(res.status()).toBe(422);
    actual(info, msg);
  });

  tc("AUTH-011", "Signup with special and Urdu characters in the name", {
    module: M, scenario: "Unicode names", steps: "Register with name containing apostrophe, hyphen and Urdu",
    data: "Ayesha O'Brien-خان", expected: "Accepted and stored exactly",
    severity: "Low",
  }, async ({ request }, info) => {
    const name = "Ayesha O'Brien-خان";
    const { res } = await register(request, { full_name: name });
    expect(res.status()).toBe(201);
    const me = await (await request.get(`${API}/me`)).json();
    expect(me.full_name).toBe(name);
    actual(info, `Stored as "${me.full_name}"`);
  });

  tc("AUTH-012", "Signup rate limit (multiple attempts from one IP)", {
    module: M, scenario: "Abuse protection", steps: "Send 12 registrations from one IP within the hour",
    data: "12 unique emails, same X-Forwarded-For", expected: "Requests after the 10th return 429",
    severity: "Medium",
  }, async ({ request }, info) => {
    const codes = [];
    for (let i = 0; i < 12; i++) codes.push((await register(request, {}, "10.250.250.250")).res.status());
    actual(info, `Statuses: ${codes.join(",")}`);
    expect(codes.slice(0, 10).every((c) => c === 201)).toBe(true);
    expect(codes.slice(10)).toEqual([429, 429]);
  });

  tc("AUTH-013", "Successful registration creates the expected user record", {
    module: M, scenario: "Data saved", steps: "Register with phone, city, exam; read /me",
    data: "phone 03001234567, city Lahore, exam USAT", expected: "/me returns the same values, role 'student'",
    severity: "High",
  }, async ({ request }, info) => {
    const { res, body } = await register(request, { phone: "03001234567", city: "Lahore", target_exam: "USAT" });
    expect(res.status()).toBe(201);
    const me = await (await request.get(`${API}/me`)).json();
    expect(me).toMatchObject({ email: body.email, phone: "03001234567", city: "Lahore", target_exam: "USAT", role: "student" });
    actual(info, `/me: role=${me.role}, exam=${me.target_exam}, city=${me.city}, phone=${me.phone}`);
  });

  na("AUTH-014", "Email verification", { module: M, scenario: "Verify email", steps: "-", data: "-", expected: "-", severity: "Low" },
    "The app has no email verification step; accounts are active immediately.");
});
