// Shared helpers and test data. No real credentials: every account is created by the suite.
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const API = "/api/v1";
const STATE = path.join(__dirname, "..", "..", "reports", ".state.json");
const ADMIN = {
  email: process.env.QA_ADMIN_EMAIL || "qa.admin@hatroom-qa.com",
  password: process.env.QA_ADMIN_PASSWORD || "QaAdmin#2026pass",
};
const PASSWORD = "QaStudent#2026";

let n = 0;
const uid = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const email = (tag = "s") => `qa.${tag}.${uid()}@hatroom-qa.com`;
// Each registration from a distinct test IP so the suite's own setup does not hit the
// 10-per-hour signup limit. The QA backend runs with TRUST_PLATFORM_IP_HEADER=true, so
// x-vercel-forwarded-for plays the role Vercel gives it in production (see SEC-046).
const fakeIp = () => `10.${(n * 7) % 250}.${Math.floor(Math.random() * 250)}.${(n * 13) % 250}`;

async function register(request, overrides = {}, ip = fakeIp()) {
  const body = { full_name: "QA Student", email: email(), password: PASSWORD, target_exam: "HAT", ...overrides };
  const res = await request.post(`${API}/auth/register`, { data: body, headers: { "x-vercel-forwarded-for": ip } });
  return { res, body };
}

async function login(request, e, p, ip) {
  return request.post(`${API}/auth/login`, { data: { email: e, password: p }, headers: ip ? { "x-vercel-forwarded-for": ip } : {} });
}

function state() {
  return JSON.parse(fs.readFileSync(STATE, "utf8"));
}

/** Run SQL against the isolated QA database only (used to move a test attempt's deadline). */
function qaSql(sql) {
  return execFileSync("psql", ["-h", "127.0.0.1", "-p", "55432", "-U", "postgres", "-d", "hatroom_qa", "-tAc", sql], {
    encoding: "utf8",
  }).trim();
}

/**
 * Test case wrapper: records report metadata as annotations.
 * meta: { module, scenario, steps, data, expected, severity }
 */
function tc(id, title, meta, fn) {
  test(`${id}: ${title}`, async ({ page, browser, request, playwright, baseURL }, info) => {
    info.annotations.push({ type: "meta", description: JSON.stringify({ id, title, ...meta }) });
    await fn({ page, browser, request, playwright, baseURL }, info);
  });
}
/** Record what was observed (goes into the "Actual Result" column). */
function actual(info, text) {
  info.annotations.push({ type: "actual", description: String(text) });
}
/** Not applicable / not implemented: skipped with a reason. */
function na(id, title, meta, reason) {
  test(`${id}: ${title}`, async ({}, info) => {
    info.annotations.push({ type: "meta", description: JSON.stringify({ id, title, ...meta }) });
    info.annotations.push({ type: "actual", description: reason });
    test.skip(true, `Not implemented: ${reason}`);
  });
}

/** Collect console errors and failed requests on a page. */
function watch(page) {
  const errors = [];
  const failed = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 300)));
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message.slice(0, 300)));
  page.on("requestfailed", (r) => {
    const t = r.failure()?.errorText || "";
    if (!t.includes("ERR_ABORTED")) failed.push(`${r.method()} ${r.url()} ${t}`);
  });
  page.on("response", (r) => r.status() >= 500 && failed.push(`${r.status()} ${r.url()}`));
  return { errors, failed };
}

module.exports = { test, expect, API, ADMIN, PASSWORD, uid, email, fakeIp, register, login, state, qaSql, tc, na, actual, watch, STATE };

// ---- exam helpers (answer key derived from the seeded stems, see global-setup) ----
const OFFSETS = { "HAT English": 0, "HAT Analytical": 1, "HAT Quantitative": 2, "USAT English": 3, "USAT Quantitative": 0, "USAT Physics": 1, "USAT Chemistry": 2, "USAT Mathematics": 3, "HAT Past paper": 1 };
function correctFor(stem) {
  const m = stem.match(/^QA (.+?) question (\d+):/);
  if (!m) return null;
  return ["A", "B", "C", "D"][(Number(m[2]) + OFFSETS[m[1]]) % 4];
}
async function sections(ctx, category = "HAT-I") {
  const o = await (await ctx.get(`${API}/categories/${category}/overview`)).json();
  return o.sections;
}
async function startPractice(ctx, { category = "HAT-I", count = 5, timed = false, mode = "section" } = {}) {
  const secs = await sections(ctx, category);
  const r = await ctx.post(`${API}/practice`, { data: { category, mode, ref_id: secs[0].id, count, timed } });
  if (r.status() !== 201) throw new Error(`practice start ${r.status()} ${await r.text()}`);
  return (await r.json()).id;
}
module.exports.correctFor = correctFor;
module.exports.sections = sections;
module.exports.startPractice = startPractice;
