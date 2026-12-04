const fs = require("fs");
const { test, expect, state, tc, actual } = require("../fixtures/test-data");
const M = "UI: Forms & accessibility";
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function axe(page) {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa"] })).violations.map((v) => `${v.id}(${v.impact},${v.nodes.length})`));
}

test.describe(M, () => {
  tc("UI-010", "Login and signup forms: labels, errors and loading state", {
    module: M, scenario: "Form usability", steps: "Check every input has a label; submit wrong login and watch the button and error",
    data: "-", expected: "All inputs labelled; error in role=alert near the form; button shows loading", severity: "Low",
  }, async ({ page }, info) => {
    const out = [];
    for (const p of ["/login", "/register"]) {
      await page.goto(p);
      const unlabeled = await page.evaluate(() => [...document.querySelectorAll("input,select,textarea")].filter((i) => i.type !== "hidden" && !(i.labels && i.labels.length) && !i.getAttribute("aria-label")).length);
      out.push(`${p} unlabeled=${unlabeled}`);
      expect(unlabeled).toBe(0);
    }
    await page.goto("/login");
    await page.getByLabel("Email").fill(state().students.A.email);
    await page.getByLabel("Password").fill("WrongPass#9");
    await page.getByRole("button", { name: /log in|sign in/i }).click();
    await expect(page.locator("form").getByRole("alert")).toBeVisible();
    actual(info, `${out.join(", ")}; error alert shown`);
  });

  for (const [id, path, who] of [["UI-011", "/", null], ["UI-012", "/login", null], ["UI-013", "/dashboard", "A"], ["UI-014", "/prepare/HAT/HAT-I", "A"], ["UI-015", "/admin/questions", "admin"]]) {
    tc(id, `Accessibility scan (axe, WCAG 2.1 AA): ${path}`, {
      module: M, scenario: "Automated a11y", steps: `Open ${path}, run axe-core`, data: "-",
      expected: "No WCAG 2.1 AA violations", severity: "Low",
    }, async ({ browser }, info) => {
      const storage = who === "admin" ? state().adminStorage : who ? state().students[who].storage : undefined;
      const ctx = await browser.newContext({ storageState: storage });
      const page = await ctx.newPage();
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const v = await axe(page);
      actual(info, v.length ? `Violations: ${v.join(", ")}` : "0 violations");
      expect(v).toEqual([]);
      await ctx.close();
    });
  }
});
