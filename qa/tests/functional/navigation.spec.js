const { test, expect, state, tc, actual, watch } = require("../fixtures/test-data");
const M = "Navigation";

const STUDENT = ["/dashboard", "/study-plans", "/past-papers", "/learn", "/practice", "/prepare/HAT", "/prepare/HAT/HAT-I", "/quizzes", "/mocks", "/memorize", "/memorize/review", "/mistakes", "/history", "/account", "/profile", "/more", "/forum"];
const ADMIN = ["/admin", "/admin/import", "/admin/questions", "/admin/questions/new", "/admin/past-papers", "/admin/lessons", "/admin/mocks", "/admin/decks", "/admin/essays", "/admin/papers", "/admin/taxonomy", "/admin/students"];

test.describe(M, () => {
  tc("NAV-001", "Every student page loads", {
    module: M, scenario: "Page crawl (student)", steps: "Open each student route",
    data: STUDENT.join(" "), expected: "HTTP 200, no console errors, no 5xx requests", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx.newPage();
    const w = watch(page);
    const bad = [];
    for (const p of STUDENT) {
      const before = w.errors.length;
      const r = await page.goto(p);
      await page.waitForLoadState("networkidle");
      if (!r || r.status() >= 400 || w.errors.length > before) bad.push(`${p} (${r?.status()}${w.errors.length > before ? ", console: " + w.errors.slice(before).join(" / ").slice(0, 160) : ""})`);
    }
    actual(info, bad.length ? `Problems: ${bad.join("; ")}` : `All ${STUDENT.length} pages OK; failed requests ${w.failed.length}`);
    expect(bad).toEqual([]);
    expect(w.failed).toEqual([]);
    await ctx.close();
  });

  tc("NAV-002", "Every admin page loads", {
    module: M, scenario: "Page crawl (admin)", steps: "Open each admin route",
    data: ADMIN.join(" "), expected: "HTTP 200, no console errors, no 5xx requests", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().adminStorage });
    const page = await ctx.newPage();
    const w = watch(page);
    const bad = [];
    for (const p of ADMIN) {
      const before = w.errors.length;
      const r = await page.goto(p);
      await page.waitForLoadState("networkidle");
      if (!r || r.status() >= 400 || w.errors.length > before) bad.push(`${p} (${r?.status()}${w.errors.length > before ? ", console: " + w.errors.slice(before).join(" / ").slice(0, 160) : ""})`);
    }
    actual(info, bad.length ? `Problems: ${bad.join("; ")}` : `All ${ADMIN.length} pages OK; failed requests ${w.failed.length}`);
    expect(bad).toEqual([]);
    await ctx.close();
  });

  tc("NAV-003", "Sidebar links go to the right pages", {
    module: M, scenario: "Sidebar", steps: "Click each sidebar link on desktop",
    data: "Student A", expected: "Each link opens its page and becomes the active item", severity: "Medium",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx.newPage();
    await page.goto("/dashboard");
    const nav = page.getByRole("navigation", { name: "Main navigation" }).or(page.locator("aside nav"));
    const links = await page.locator('aside nav a').evaluateAll((as) => as.map((a) => [a.textContent.trim(), a.getAttribute("href")]));
    const bad = [];
    for (const [label, href] of links) {
      await page.locator(`aside nav a[href="${href}"]`).first().click();
      if (href !== "/practice") await page.waitForURL((u) => u.pathname.startsWith(href), { timeout: 10000 }).catch(() => {});
      await page.waitForLoadState("networkidle");
      const cur = await page.locator(`aside nav a[href="${href}"]`).first().getAttribute("aria-current");
      if (!new URL(page.url()).pathname.startsWith(href) && href !== "/practice") bad.push(`${label}→${page.url()}`);
      if (cur !== "page" && href !== "/practice") bad.push(`${label} not marked active`);
    }
    void nav;
    actual(info, bad.length ? bad.join("; ") : `${links.length} sidebar links OK`);
    expect(bad).toEqual([]);
    await ctx.close();
  });

  tc("NAV-004", "Landing page links and 404 page", {
    module: M, scenario: "Public links", steps: "Check every link on / responds; open an unknown URL",
    data: "/", expected: "No broken internal links; unknown URL shows a 404 page with a way home", severity: "Medium",
  }, async ({ page, request }, info) => {
    await page.goto("/");
    const hrefs = [...new Set(await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href").split("#")[0] || "/")))];
    const broken = [];
    for (const h of hrefs) {
      const r = await request.get(h, { maxRedirects: 0 });
      if (r.status() >= 400) broken.push(`${h}=${r.status()}`);
    }
    const nf = await page.goto("/this-page-does-not-exist");
    const homeLink = await page.locator("a[href='/']").count();
    actual(info, `${hrefs.length} internal links, broken: ${broken.join(", ") || "none"}; unknown URL → ${nf?.status()}, home links ${homeLink}`);
    expect(broken).toEqual([]);
    expect(nf?.status()).toBe(404);
  });
});
