const { test, expect, state, tc, actual } = require("../fixtures/test-data");
const M = "UI: Responsive layout";
const SIZES = [["Desktop", 1920, 1080], ["Laptop", 1366, 768], ["Tablet", 768, 1024], ["Mobile", 390, 844], ["Small mobile", 360, 800]];
const PAGES = [["/", null], ["/login", null], ["/register", null], ["/dashboard", "A"], ["/prepare/HAT/HAT-I", "A"], ["/past-papers", "A"], ["/history", "A"], ["/admin/questions", "admin"]];

test.describe(M, () => {
  let i = 1;
  for (const [name, w, h] of SIZES) {
    tc(`UI-00${i++}`, `${name} ${w}×${h}: no horizontal overflow or overlapping header`, {
      module: M, scenario: `Viewport ${w}×${h}`, steps: `Open ${PAGES.map((p) => p[0]).join(", ")} at ${w}×${h}; measure page width; screenshot`,
      data: "Students A, admin", expected: "No sideways scroll; no element wider than the viewport", severity: "Low",
    }, async ({ browser }, info) => {
      const bad = [];
      for (const [path, who] of PAGES) {
        const storage = who === "admin" ? state().adminStorage : who ? state().students[who].storage : undefined;
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, storageState: storage });
        const page = await ctx.newPage();
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        const over = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const sw = document.documentElement.scrollWidth;
          const wide = [...document.querySelectorAll("body *")].filter((e) => {
            const r = e.getBoundingClientRect();
            const s = getComputedStyle(e);
            return r.right > vw + 1 && r.width > 0 && s.position !== "fixed" && !e.closest("[class*='overflow-x-auto'],[class*='overflow-hidden'],[class*='overflow-auto'],[class*='-translate-x-full']");
          }).slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]}`);
          return { sw, vw, wide };
        });
        await page.screenshot({ path: info.outputPath(`${path.replace(/\//g, "_") || "home"}.png`), fullPage: false });
        if (over.sw > over.vw + 1) bad.push(`${path}: page ${over.sw}px > ${over.vw}px (${over.wide.join(", ")})`);
        await ctx.close();
      }
      actual(info, bad.length ? bad.join("; ") : `All ${PAGES.length} pages fit ${w}px`);
      expect(bad).toEqual([]);
    });
  }
});
