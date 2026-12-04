const { test, expect, API, PASSWORD, register, login, tc, na, actual } = require("../fixtures/test-data");
const M = "Password";

test.describe(M, () => {
  for (const [id, t] of [
    ["AUTH-050", "Password reset with registered email"],
    ["AUTH-051", "Password reset with nonexistent email"],
    ["AUTH-052", "Invalid, expired or reused reset token"],
  ]) na(id, t, { module: M, scenario: "Forgot password", steps: "-", data: "-", expected: "-", severity: "Medium" },
    "There is no 'forgot password' flow (no reset endpoint or page). Students who forget their password cannot recover the account themselves.");

  tc("AUTH-053", "Change password: wrong current password", {
    module: M, scenario: "Change password", steps: "POST /me/password with a wrong current password",
    data: "current=Wrong#123", expected: "Rejected (400/401), password unchanged", severity: "High",
  }, async ({ request }, info) => {
    await register(request);
    const r = await request.post(`${API}/me/password`, { data: { current_password: "Wrong#123", new_password: "NewPass#2026" } });
    actual(info, `Status ${r.status()}`);
    expect([400, 401, 403]).toContain(r.status());
  });

  tc("AUTH-054", "Change password: new password too short", {
    module: M, scenario: "Change password", steps: "POST /me/password with a 5-character new password",
    data: "new=abc12", expected: "422", severity: "Medium",
  }, async ({ request }, info) => {
    await register(request);
    const r = await request.post(`${API}/me/password`, { data: { current_password: PASSWORD, new_password: "abc12" } });
    actual(info, `Status ${r.status()}`);
    expect(r.status()).toBe(422);
  });

  tc("AUTH-055", "Change password: old password stops working, new one works, other sessions end", {
    module: M, scenario: "Change password",
    steps: "Sign in on two devices, change password on one, then try old password, new password, and the other device's session",
    data: "QaStudent#2026 → NewPass#2026", expected: "Old password 401, new password 200, other device signed out", severity: "High",
  }, async ({ playwright, baseURL }, info) => {
    const dev1 = await playwright.request.newContext({ baseURL });
    const { body } = await register(dev1);
    const dev2 = await playwright.request.newContext({ baseURL });
    await login(dev2, body.email, PASSWORD, "10.50.0.1");
    const ch = await dev1.post(`${API}/me/password`, { data: { current_password: PASSWORD, new_password: "NewPass#2026" } });
    const oldPw = (await login(await playwright.request.newContext({ baseURL }), body.email, PASSWORD, "10.50.0.2")).status();
    const newPw = (await login(await playwright.request.newContext({ baseURL }), body.email, "NewPass#2026", "10.50.0.3")).status();
    const other = (await dev2.get(`${API}/me`)).status();
    const same = (await dev1.get(`${API}/me`)).status();
    actual(info, `change=${ch.status()}, old password=${oldPw}, new password=${newPw}, other device=${other}, this device=${same}`);
    expect(ch.ok()).toBe(true);
    expect(oldPw).toBe(401);
    expect(newPw).toBe(200);
    expect(other).toBe(401);
    expect(same).toBe(200);
  });
});
