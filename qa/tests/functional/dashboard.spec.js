const { test, expect, API, PASSWORD, register, state, tc, actual, watch } = require("../fixtures/test-data");
const M = "Onboarding & dashboard";

test.describe(M, () => {
  tc("FUNC-001", "Onboarding: choose test, category and goal", {
    module: M, scenario: "First-run setup", steps: "Register, pick HAT, pick HAT-I, keep a goal, 'Start preparing'",
    data: "New student", expected: "Lands on /dashboard with HAT-I as the track", severity: "Critical",
  }, async ({ page }, info) => {
    const w = watch(page);
    await register(page.request, { target_exam: undefined });
    await page.goto("/onboarding");
    await page.getByRole("button", { name: /^HAT\b/ }).first().click();
    await page.getByRole("button", { name: /Continue/ }).click();
    await page.getByRole("button", { name: /HAT-I\b/ }).first().click();
    await page.getByRole("button", { name: /Continue/ }).click();
    await page.getByRole("button", { name: /Start preparing/ }).click();
    await page.waitForURL(/\/dashboard/);
    const me = await (await page.request.get(`${API}/me`)).json();
    actual(info, `Dashboard reached; preferred_category=${me.preferred_category}; console errors ${w.errors.length}`);
    expect(me.preferred_category).toBe("HAT-I");
  });

  tc("FUNC-002", "Student without a track is sent to onboarding", {
    module: M, scenario: "Guard", steps: "Register without finishing onboarding, open /dashboard",
    data: "New student", expected: "Redirect to /onboarding", severity: "Medium",
  }, async ({ page }, info) => {
    await register(page.request);
    await page.goto("/dashboard");
    actual(info, `Ended on ${new URL(page.url()).pathname}`);
    expect(page.url()).toContain("/onboarding");
  });

  tc("FUNC-003", "Dashboard loads with greeting, goal and progress", {
    module: M, scenario: "Dashboard content", steps: "Student A opens /dashboard",
    data: "Student A", expected: "Welcome heading with first name, today's goal, KPI cards; no console errors or failed requests", severity: "High",
  }, async ({ browser }, info) => {
    const ctx = await browser.newContext({ storageState: state().students.A.storage });
    const page = await ctx.newPage();
    const w = watch(page);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Welcome back, QA");
    await expect(page.getByText(/Today.s goal/)).toBeVisible();
    await expect(page.getByText("Overall progress")).toBeVisible();
    actual(info, `Heading OK; console errors ${w.errors.length}; failed requests ${w.failed.length}`);
    expect(w.errors).toEqual([]);
    expect(w.failed).toEqual([]);
    await ctx.close();
  });

  tc("FUNC-004", "Profile update is saved", {
    module: M, scenario: "Account settings", steps: "PATCH name, city, daily goal; reload /account",
    data: "name 'QA Renamed', city Karachi, goal 30", expected: "Values persist and show on /account", severity: "High",
  }, async ({ page }, info) => {
    await register(page.request);
    const r = await page.request.patch(`${API}/me`, { data: { preferred_category: "HAT-I", full_name: "QA Renamed", city: "Karachi", daily_goal: 30 } });
    expect(r.ok()).toBe(true);
    await page.goto("/account");
    const html = await page.content();
    const me = await (await page.request.get(`${API}/me`)).json();
    actual(info, `/me: ${me.full_name}, ${me.city}, goal ${me.daily_goal}; name on page: ${html.includes("QA Renamed")}`);
    expect(me).toMatchObject({ full_name: "QA Renamed", city: "Karachi", daily_goal: 30 });
  });

  tc("FUNC-005", "Profile update validation", {
    module: M, scenario: "Invalid profile values", steps: "PATCH daily_goal=1, full_name='A', unknown category",
    data: "goal 1, name 'A', category 'NOPE'", expected: "422/400 for each; profile unchanged", severity: "Medium",
  }, async ({ request }, info) => {
    await register(request);
    const a = (await request.patch(`${API}/me`, { data: { daily_goal: 1 } })).status();
    const b = (await request.patch(`${API}/me`, { data: { full_name: "A" } })).status();
    const c = (await request.patch(`${API}/me`, { data: { preferred_category: "NOPE" } })).status();
    actual(info, `goal=1 → ${a}, name='A' → ${b}, category NOPE → ${c}`);
    expect(a).toBe(422);
    expect(b).toBe(422);
    expect([400, 404, 422]).toContain(c);
  });
});
