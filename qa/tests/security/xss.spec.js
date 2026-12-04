const { test, expect, API, PASSWORD, register, state, startPractice, tc, actual } = require("../fixtures/test-data");
const M = "Security: XSS";
const P1 = "<script>alert('XSS')</script>";
const P2 = "<img src=x onerror=alert('XSS')>";
const P3 = "\"><svg onload=alert('XSS')>";

function trap(page) {
  const fired = [];
  page.on("dialog", async (d) => { fired.push(d.message()); await d.dismiss(); });
  return fired;
}

test.describe(M, () => {
  tc("SEC-010", "Stored XSS in the student's name", {
    module: M, scenario: "Name shown on dashboard and sidebar", steps: "Register with an XSS name, onboard, open /dashboard and /account",
    data: P2, expected: "Name shown as text; no script runs", severity: "High",
  }, async ({ page }, info) => {
    const fired = trap(page);
    await register(page.request, { full_name: P2 });
    await page.request.patch(`${API}/me`, { data: { preferred_category: "HAT-I" } });
    await page.goto("/dashboard");
    await page.goto("/account");
    await page.waitForTimeout(800);
    const shown = await page.getByText(P2, { exact: false }).count();
    actual(info, `Dialogs fired: ${fired.length}; payload visible as text in ${shown} place(s)`);
    expect(fired).toEqual([]);
    expect(await page.locator("img[src='x']").count()).toBe(0);
  });

  tc("SEC-011", "Stored XSS in profile city and phone", {
    module: M, scenario: "Profile fields", steps: "PATCH /me city/phone with payloads, open account and profile pages",
    data: `${P1} / ${P3}`, expected: "Rendered as text; no script runs", severity: "High",
  }, async ({ page }, info) => {
    const fired = trap(page);
    await register(page.request);
    await page.request.patch(`${API}/me`, { data: { preferred_category: "HAT-I", city: P1, phone: P3.slice(0, 30) } });
    await page.goto("/account");
    await page.goto("/profile");
    await page.waitForTimeout(800);
    actual(info, `Dialogs fired: ${fired.length}; <svg onload> nodes: ${await page.locator("svg[onload]").count()}`);
    expect(fired).toEqual([]);
  });

  tc("SEC-012", "Stored XSS in question text shown to students and admins", {
    module: M, scenario: "Admin-authored content",
    steps: "Admin creates and publishes a HAT question whose stem, options and explanation contain payloads; student practises it; admin opens the bank",
    data: `${P1}, ${P2}, ${P3}`, expected: "Shown as literal text everywhere; no script runs", severity: "High",
  }, async ({ browser, playwright, baseURL }, info) => {
    const admin = await playwright.request.newContext({ baseURL, storageState: state().adminStorage });
    const tax = await (await admin.get(`${API}/admin/taxonomy`)).json();
    const exam = tax.exams.find((e) => e.code === "HAT");
    const subj = tax.subjects.find((s) => s.slug === "english-verbal");
    const created = await admin.post(`${API}/admin/questions`, {
      data: { exam_id: exam.id, subject_id: subj.id, stem: `XSS-STEM ${P1}`, option_a: P2, option_b: P3, option_c: "c", option_d: "d",
        correct_option: "A", explanation: `XSS-EXPL ${P2}`, status: "published" },
    });
    expect(created.status()).toBe(201);
    const qid = (await created.json()).id;

    const aCtx = await browser.newContext({ storageState: state().adminStorage });
    const ap = await aCtx.newPage();
    const fired = trap(ap);
    await ap.goto(`/admin/questions?q=XSS-STEM`);
    await ap.goto(`/admin/questions/${qid}`);
    await ap.waitForTimeout(800);

    // Student practises English until the XSS question appears (bank is small).
    const sCtx = await browser.newContext({ storageState: state().students.A.storage });
    const sp = await sCtx.newPage();
    const fired2 = trap(sp);
    let seen = false;
    for (let i = 0; i < 4 && !seen; i++) {
      const id = await startPractice(sp.request, { count: 20 });
      const att = await (await sp.request.get(`${API}/attempts/${id}`)).json();
      const pos = att.questions.find((q) => q.stem.startsWith("XSS-STEM"));
      if (pos) {
        await sp.goto(`/attempt/${id}`);
        for (let k = 1; k < pos.position; k++) await sp.getByRole("button", { name: /^Next/ }).first().click();
        await expect(sp.getByText("XSS-STEM", { exact: false })).toBeVisible();
        seen = true;
      }
      await sp.request.post(`${API}/attempts/${id}/submit`);
    }
    actual(info, `Admin dialogs: ${fired.length}; student saw the question: ${seen}; student dialogs: ${fired2.length}`);
    expect(fired).toEqual([]);
    expect(fired2).toEqual([]);
    await aCtx.close();
    await sCtx.close();
    await admin.delete(`${API}/admin/questions/${qid}`);
  });

  tc("SEC-013", "Reflected XSS through the admin search box", {
    module: M, scenario: "URL ?q= reflected into the page", steps: "Admin opens /admin/questions?q=<payload>",
    data: P3, expected: "Payload shown only inside the input value; no script", severity: "Medium",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().adminStorage });
    const page = await ctx.newPage();
    const fired = trap(page);
    await page.goto(`/admin/questions?q=${encodeURIComponent(P3)}`);
    await page.waitForTimeout(800);
    const val = await page.getByLabel("Search questions").inputValue();
    actual(info, `Dialogs: ${fired.length}; search box value: ${val}`);
    expect(fired).toEqual([]);
    await ctx.close();
  });

  tc("SEC-014", "javascript: URL in the login redirect", {
    module: M, scenario: "DOM XSS via ?next=", steps: "Open /login?next=javascript:alert('XSS'), log in",
    data: "next=javascript:alert('XSS')", expected: "No script; user lands on the dashboard", severity: "High",
  }, async ({ page }, info) => {
    const fired = trap(page);
    await page.goto(`/login?next=${encodeURIComponent("javascript:alert('XSS')")}`);
    await page.getByLabel("Email").fill(state().students.B.email);
    await page.getByLabel("Password").fill(PASSWORD);
    await page.getByRole("button", { name: /log in|sign in/i }).click();
    await page.waitForTimeout(2000);
    actual(info, `Dialogs: ${fired.length}; final URL ${new URL(page.url()).pathname}`);
    expect(fired).toEqual([]);
  });

  tc("SEC-015", "Stored XSS in an imported lesson", {
    module: M, scenario: "Lesson import content", steps: "Admin imports and publishes a lesson containing payloads; student opens it",
    data: `Lesson title and tip containing ${P2}`, expected: "Shown as text; no script", severity: "High",
  }, async ({ browser, playwright, baseURL }, info) => {
    const admin = await playwright.request.newContext({ baseURL, storageState: state().adminStorage });
    const body = `Subject: Quantitative Reasoning\nLesson: XSS lesson ${P3}\nTip: ${P2}\nExample: ${P1}\n`;
    const r = await admin.post(`${API}/admin/lessons/import`, {
      multipart: { file: { name: "x.txt", mimeType: "text/plain", buffer: Buffer.from(body) }, exam: "HAT", publish: "true", dry_run: "false" },
    });
    expect(r.ok()).toBe(true);
    const id = (await r.json()).created[0];
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx.newPage();
    const fired = trap(page);
    await page.goto("/learn");
    await page.goto(`/learn/${id}`);
    await page.waitForTimeout(800);
    actual(info, `Lesson page ${page.url().includes(`/learn/${id}`) ? "opened" : "did not open"}; dialogs: ${fired.length}`);
    expect(fired).toEqual([]);
    await admin.delete(`${API}/admin/lessons/${id}`);
    await ctx.close();
  });

  tc("SEC-016", "Question image URL accepts non-HTTP schemes", {
    module: M, scenario: "image_url validation", steps: "Admin creates a draft question with image_url=javascript:… and data:… ",
    data: "javascript:alert('XSS'), data:text/html,…", expected: "Rejected: only https image URLs allowed", severity: "Low",
  }, async ({ playwright, baseURL }, info) => {
    const admin = await playwright.request.newContext({ baseURL, storageState: state().adminStorage });
    const tax = await (await admin.get(`${API}/admin/taxonomy`)).json();
    const base = { exam_id: tax.exams[0].id, subject_id: tax.subjects[0].id, stem: "img url test", option_a: "a", option_b: "b", option_c: "c", option_d: "d", correct_option: "A" };
    const r1 = await admin.post(`${API}/admin/questions`, { data: { ...base, image_url: "javascript:alert('XSS')" } });
    const r2 = await admin.post(`${API}/admin/questions`, { data: { ...base, image_url: "data:text/html,<script>alert(1)</script>" } });
    actual(info, `javascript: → ${r1.status()}, data: → ${r2.status()}`);
    for (const r of [r1, r2]) if (r.status() === 201) await admin.delete(`${API}/admin/questions/${(await r.json()).id}`);
    expect(r1.status()).toBe(422);
    expect(r2.status()).toBe(422);
  });
});
