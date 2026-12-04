// @ts-check
const { defineConfig } = require("@playwright/test");

/**
 * HATroom QA suite. Targets a LOCAL test stack (never production):
 *   web  http://127.0.0.1:3006  (next start, proxies /api/v1 to the API)
 *   api  http://127.0.0.1:8000  (uvicorn, isolated hatroom_qa database)
 */
module.exports = defineConfig({
  testDir: "./tests",
  outputDir: "./reports/artifacts",
  globalSetup: require.resolve("./tests/fixtures/global-setup.js"),
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1, // shared rate limits and data: run in order, gently
  retries: 0,
  reporter: [
    ["list"],
    ["html", { outputFolder: "reports/html", open: "never" }],
    ["json", { outputFile: "reports/results.json" }],
  ],
  use: {
    baseURL: process.env.QA_BASE_URL || "http://127.0.0.1:3006",
    channel: "chrome",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "off",
    viewport: { width: 1366, height: 768 },
  },
});
