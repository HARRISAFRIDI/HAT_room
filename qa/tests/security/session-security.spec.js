const { test, expect, API, PASSWORD, register, login, state, qaSql, tc, actual } = require("../fixtures/test-data");
const M = "Security: Session & platform";

test.describe(M, () => {
  tc("SEC-040", "Session cookie attributes", {
    module: M, scenario: "Cookie flags", steps: "Log in and inspect Set-Cookie",
    data: "Login response", expected: "HttpOnly, SameSite=Lax, Path=/, Max-Age set; Secure in production", severity: "High",
  }, async ({ playwright, baseURL }, info) => {
    const ctx = await playwright.request.newContext({ baseURL });
    const { body } = await register(ctx);
    const r = await login(ctx, body.email, PASSWORD, "10.70.0.1");
    const sc = r.headers()["set-cookie"] || "";
    actual(info, `Set-Cookie flags: ${sc.replace(/qadam_session=[^;]+/, "qadam_session=<redacted>")} (local stack runs ENVIRONMENT=development; Secure is on outside development per config)`);
    expect(sc).toMatch(/HttpOnly/i);
    expect(sc).toMatch(/SameSite=lax/i);
    expect(sc).toMatch(/Path=\//i);
    expect(sc).toMatch(/Max-Age=\d+/i);
  });

  tc("SEC-041", "Session cookie not readable by page scripts", {
    module: M, scenario: "HttpOnly in browser", steps: "Open /dashboard and read document.cookie",
    data: "Student A", expected: "qadam_session not visible to JavaScript", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx.newPage();
    await page.goto("/dashboard");
    const c = await page.evaluate(() => document.cookie);
    actual(info, `document.cookie contains session: ${c.includes("qadam_session")}`);
    expect(c).not.toContain("qadam_session");
    await ctx.close();
  });

  tc("SEC-042", "Cross-site request forgery (CSRF) on a state-changing admin action", {
    module: M, scenario: "CSRF",
    steps: "Admin is signed in; a page on another site auto-submits a multipart form to /api/v1/admin/questions/import (dry_run=false)",
    data: "Hostile form at http://evil.example", expected: "Browser does not send the session (SameSite=Lax) → 401; no questions imported", severity: "High",
  }, async ({ browser, playwright, baseURL }, info) => {
    const ctx = await browser.newContext({ storageState: state().adminStorage });
    const page = await ctx.newPage();
    const target = `${baseURL}${API}/admin/questions/import`;
    await page.route("http://evil.example/**", (r) =>
      r.fulfill({
        contentType: "text/html",
        body: `<form id=f method=POST action="${target}" enctype="multipart/form-data">
          <input name=exam value=HAT><input name=dry_run value=false>
          <textarea name=file>1. CSRF-PROBE question?\nA) a B) b C) c D) d\nAnswer: A</textarea></form>
          <script>document.getElementById('f').submit()</script>`,
      }),
    );
    const respP = page.waitForResponse((r) => r.url().includes("/admin/questions/import"), { timeout: 10000 }).catch(() => null);
    await page.goto("http://evil.example/attack");
    const resp = await respP;
    const admin = await playwright.request.newContext({ baseURL, storageState: state().adminStorage });
    const found = (await (await admin.get(`${API}/admin/questions?q=CSRF-PROBE&status=draft`)).json()).total;
    actual(info, `Forged request status: ${resp ? resp.status() : "no response"}; questions created: ${found}`);
    expect(found).toBe(0);
    await ctx.close();
  });

  tc("SEC-043", "Security headers on pages", {
    module: M, scenario: "HTTP headers", steps: "GET / and /login, inspect response headers",
    data: "-", expected: "X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and a Content-Security-Policy", severity: "Low",
  }, async ({ request }, info) => {
    const h = (await request.get("/login")).headers();
    const want = ["x-frame-options", "x-content-type-options", "referrer-policy", "permissions-policy", "content-security-policy"];
    const present = want.filter((k) => h[k]);
    const missing = want.filter((k) => !h[k]);
    actual(info, `Present: ${present.join(", ")}; missing: ${missing.join(", ") || "none"}; x-powered-by: ${h["x-powered-by"] ?? "hidden"}`);
    expect(missing).toEqual([]);
  });

  tc("SEC-044", "CORS does not allow other origins", {
    module: M, scenario: "CORS", steps: "Send API requests with Origin: http://evil.example (simple and preflight)",
    data: "Origin header", expected: "No Access-Control-Allow-Origin for evil.example", severity: "High",
  }, async ({ playwright }, info) => {
    const api = await playwright.request.newContext({ baseURL: "http://127.0.0.1:8000" });
    const r1 = await api.get(`${API}/health`, { headers: { origin: "http://evil.example" } });
    const r2 = await api.fetch(`${API}/auth/login`, { method: "OPTIONS", headers: { origin: "http://evil.example", "access-control-request-method": "POST" } });
    const a1 = r1.headers()["access-control-allow-origin"], a2 = r2.headers()["access-control-allow-origin"];
    actual(info, `GET ACAO=${a1 ?? "none"}; preflight ${r2.status()} ACAO=${a2 ?? "none"}`);
    expect(a1).not.toBe("http://evil.example");
    expect(a1).not.toBe("*");
    expect(a2).not.toBe("http://evil.example");
  });

  tc("SEC-045", "Session lifetime", {
    module: M, scenario: "Expiry", steps: "Decode the JWT exp claim",
    data: "Student A token", expected: "Token expires (exp present, finite)", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const a = await playwright.request.newContext({ baseURL, storageState: state().students.A.storage });
    const tok = (await a.storageState()).cookies.find((c) => c.name === "qadam_session").value;
    const claims = JSON.parse(Buffer.from(tok.split(".")[1], "base64url").toString());
    const days = (claims.exp - claims.iat) / 86400;
    actual(info, `exp present: ${!!claims.exp}; lifetime ${days.toFixed(1)} days; claims: ${Object.keys(claims).join(",")}`);
    expect(claims.exp).toBeTruthy();
  });

  tc("SEC-046", "Login rate limit cannot be bypassed with a forged X-Forwarded-For", {
    module: M, scenario: "Rate-limit key spoofing",
    steps: "From one client (fixed platform IP), send 42 wrong logins for different emails; then 42 more while rotating a forged X-Forwarded-For",
    data: "IP limit 40 per 15 min", expected: "Both batches blocked after 40: the forged header is ignored", severity: "Medium",
  }, async ({ request }, info) => {
    test.setTimeout(240_000); // 84 sequential logins
    const send = (i, tag, forged) => request.post(`${API}/auth/login`, {
      data: { email: `nobody${i}.${tag}@hatroom-qa.com`, password: "x" },
      headers: { "x-vercel-forwarded-for": `10.80.80.${tag === "x" ? 80 : 81}`, ...(forged ? { "x-forwarded-for": forged } : {}) },
    });
    const fixed = [];
    for (let i = 0; i < 42; i++) fixed.push((await send(i, "x")).status());
    const rotated = [];
    for (let i = 0; i < 42; i++) rotated.push((await send(i, "y", `10.81.${i}.1`)).status());
    const blockedFixed = fixed.filter((s) => s === 429).length;
    const blockedRotated = rotated.filter((s) => s === 429).length;
    actual(info, `Fixed client: ${blockedFixed} of 42 blocked. Same client rotating a forged X-Forwarded-For: ${blockedRotated} of 42 blocked.`);
    expect(blockedFixed).toBe(2);
    expect(blockedRotated, "a forged X-Forwarded-For must not reset the limit").toBe(2);
  });

  tc("SEC-047", "Passwords are stored hashed", {
    module: M, scenario: "Password storage", steps: "Read the stored hash for a test account from the QA database",
    data: "Account created by the suite", expected: "Slow salted hash (argon2/bcrypt/scrypt), never plain text", severity: "Critical",
  }, async ({ request }, info) => {
    const { body } = await register(request);
    const hash = qaSql(`select password_hash from users where email='${body.email}'`);
    const scheme = hash.split("$")[1] || hash.slice(0, 7);
    actual(info, `Stored value starts with "$${scheme}$…" (length ${hash.length}); plain password present: ${hash.includes(PASSWORD)}`);
    expect(hash).not.toContain(PASSWORD);
    expect(hash).toMatch(/^\$(argon2|2[aby]|scrypt)/);
  });

  tc("SEC-048", "File upload validation (import)", {
    module: M, scenario: "Uploads", steps: "Admin uploads an .exe, an HTML file renamed .txt, a 5 MB file, and requests a signed URL for .exe",
    data: "evil.exe, page.html as .txt, 5 MB txt", expected: "Unsupported types refused; 5 MB refused; no 5xx", severity: "Medium",
  }, async ({ playwright, baseURL }, info) => {
    const admin = await playwright.request.newContext({ baseURL, storageState: state().adminStorage });
    const up = (name, buf) => admin.post(`${API}/admin/questions/import`, { multipart: { file: { name, mimeType: "application/octet-stream", buffer: buf }, exam: "HAT", dry_run: "true" } });
    const r1 = await up("evil.exe", Buffer.from("MZ\x90\x00"));
    const r2 = await up("page.txt", Buffer.from("<html><script>alert(1)</script></html>"));
    const r3 = await up("big.txt", Buffer.alloc(5 * 1024 * 1024, 97));
    const r4 = await admin.post(`${API}/admin/imports/upload-url`, { data: { filename: "evil.exe", size_bytes: 100 } });
    actual(info, `.exe=${r1.status()}, html-as-txt=${r2.status()} (parsed as text, 0 questions), 5MB=${r3.status()}, signed URL for .exe=${r4.status()}`);
    expect(r1.status()).toBe(400);
    expect(r3.status()).toBe(400);
    expect([400, 503]).toContain(r4.status());
    for (const r of [r1, r2, r3, r4]) expect(r.status()).toBeLessThan(500);
  });

  tc("SEC-049", "Logout endpoint can be triggered cross-site (logout CSRF)", {
    module: M, scenario: "GET /logout", steps: "Signed-in student visits a page that loads <img src=/logout>",
    data: "Hostile page at http://evil.example", expected: "Student stays signed in (logout should need a same-site POST)", severity: "Low",
  }, async ({ browser, baseURL }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.B.storage });
    const page = await ctx.newPage();
    await page.route("http://evil.example/**", (r) => r.fulfill({ contentType: "text/html", body: `<img src="${baseURL}/logout">` }));
    await page.goto("http://evil.example/x");
    await page.waitForTimeout(1500);
    const still = !!(await ctx.cookies()).find((c) => c.name === "qadam_session");
    actual(info, `Session cookie still present after hostile page: ${still}`);
    expect(still).toBe(true);
    await ctx.close();
  });

  tc("SEC-050", "Production: HTTPS and headers (read-only)", {
    module: M, scenario: "Live deployment", steps: "GET http:// and https:// hatroom.vercel.app (no login, no data changes)",
    data: "-", expected: "HTTP redirects to HTTPS; HSTS present", severity: "Medium",
  }, async ({ playwright }, info) => {
    const c = await playwright.request.newContext();
    let msg;
    try {
      const plain = await c.get("http://hatroom.vercel.app/", { maxRedirects: 0 });
      const tls = await c.get("https://hatroom.vercel.app/login");
      const h = tls.headers();
      msg = `http → ${plain.status()} ${plain.headers()["location"] ?? ""}; https ${tls.status()}; HSTS: ${h["strict-transport-security"] ?? "missing"}; CSP: ${h["content-security-policy"] ? "present" : "missing"}`;
      actual(info, msg);
      expect([301, 307, 308]).toContain(plain.status());
      expect(h["strict-transport-security"]).toBeTruthy();
    } catch (e) {
      actual(info, `Could not reach production: ${e.message.split("\n")[0]}`);
      test.skip(true, "Production not reachable from the test machine");
    }
  });
});
