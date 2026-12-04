// Builds the CSV / Markdown reports from Playwright's JSON output and the triaged bug list.
//   reports/results.json   (Playwright json reporter)
//   reports/bugs.json      (confirmed bugs, written after reproducing each failure)
const fs = require("fs");
const path = require("path");
const R = path.join(__dirname, "..", "reports");
const results = JSON.parse(fs.readFileSync(path.join(R, "results.json"), "utf8"));
const bugs = fs.existsSync(path.join(R, "bugs.json")) ? JSON.parse(fs.readFileSync(path.join(R, "bugs.json"), "utf8")) : [];
const env = JSON.parse(fs.readFileSync(path.join(R, "environment.json"), "utf8"));

const rows = [];
function walk(suite, file) {
  for (const s of suite.suites || []) walk(s, s.file || file);
  for (const spec of suite.specs || []) {
    for (const t of spec.tests) {
      const res = t.results[t.results.length - 1] || {};
      const ann = [...(t.annotations || []), ...(res.annotations || [])];
      const meta = JSON.parse((ann.find((a) => a.type === "meta") || {}).description || "{}");
      const act = ann.filter((a) => a.type === "actual").map((a) => a.description).join(" ");
      const status = t.status === "skipped" ? "Not Applicable" : res.status === "passed" ? "Pass" : res.status === "timedOut" || res.status === "failed" ? "Fail" : "Blocked";
      const err = (res.error?.message || "").replace(/\x1b\[[0-9;]*m/g, "").split("\n").slice(0, 3).join(" ").slice(0, 300);
      // Evidence: the copies collected into reports/screenshots and reports/traces (named after the artifact folder).
      const evidence = [...new Set((res.attachments || []).filter((a) => a.path).map((a) => {
        const dir = path.basename(path.dirname(a.path)).slice(0, 60);
        return a.name === "trace" ? `traces/${dir}.zip` : a.contentType === "image/png" ? `screenshots/${dir}.png` : null;
      }).filter(Boolean))];
      const bug = bugs.find((b) => (b.tests || []).includes(meta.id));
      rows.push({
        id: meta.id || spec.title.split(":")[0], module: meta.module || "", scenario: meta.scenario || "", description: meta.title || spec.title,
        pre: preconditions(meta.module), steps: meta.steps || "", data: meta.data || "", expected: meta.expected || "",
        actual: act || (status === "Fail" ? err : ""), status, severity: status === "Fail" ? (bug?.severity || meta.severity || "") : "",
        bug: status === "Fail" ? (bug?.id || "TEST-ISSUE") : bug ? `${bug.id} (${bug.status.toLowerCase()}, retested)` : "", evidence: status === "Fail" ? (evidence.join("; ") || "reports/run.log") : status === "Pass" ? "reports/html (passed run)" : "",
        ms: res.duration || 0, file,
      });
    }
  }
}
function preconditions(m = "") {
  if (/admin/i.test(m)) return "QA stack running; signed in as QA admin";
  if (/Signup|Login|Logout|Password/i.test(m)) return "QA stack running; fresh test account where needed";
  if (/Security/i.test(m)) return "QA stack running; Students A and B and QA admin exist";
  return "QA stack running; Student A/B onboarded to HAT-I; seeded question bank";
}
walk(results, "");
rows.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));

const csv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const cols = ["Test Case ID", "Module", "Test Scenario", "Test Description", "Preconditions", "Test Steps", "Test Data", "Expected Result", "Actual Result", "Status", "Severity", "Bug ID", "Evidence"];
const keys = ["id", "module", "scenario", "description", "pre", "steps", "data", "expected", "actual", "status", "severity", "bug", "evidence"];
fs.writeFileSync(path.join(R, "test-cases-report.csv"), [cols.map(csv).join(","), ...rows.map((r) => keys.map((k) => csv(r[k])).join(","))].join("\n"));

const md = (s) => String(s ?? "").replace(/\|/g, "\|").replace(/\n/g, " ");
fs.writeFileSync(path.join(R, "test-cases-report.md"),
  `# HATroom test cases\n\nGenerated ${env.date}. ${rows.length} cases. Columns follow the requested template.\n\n` +
  `| ${cols.join(" | ")} |\n|${cols.map(() => "---").join("|")}|\n` + rows.map((r) => `| ${keys.map((k) => md(r[k])).join(" | ")} |`).join("\n") + "\n");

const bcols = ["Bug ID", "Bug Title", "Module", "Description", "Steps to Reproduce", "Expected Result", "Actual Result", "Severity", "Priority", "Status", "Environment", "Evidence", "Recommendation"];
const bkeys = ["id", "title", "module", "description", "steps", "expected", "actual", "severity", "priority", "status", "environment", "evidence", "recommendation"];
fs.writeFileSync(path.join(R, "bug-report.csv"), [bcols.map(csv).join(","), ...bugs.map((b) => bkeys.map((k) => csv(k === "environment" ? env.short : b[k])).join(","))].join("\n"));

const count = (s) => rows.filter((r) => r.status === s).length;
const stats = { total: rows.length, pass: count("Pass"), fail: count("Fail"), blocked: count("Blocked"), na: count("Not Applicable") };
stats.executed = stats.pass + stats.fail;
stats.rate = stats.executed ? ((stats.pass / stats.executed) * 100).toFixed(1) : "0.0";
const sev = (s) => bugs.filter((b) => b.severity === s).length;
const modules = [...new Set(rows.map((r) => r.module))].map((m) => {
  const rs = rows.filter((r) => r.module === m);
  const c = (s) => rs.filter((r) => r.status === s).length;
  return { m, total: rs.length, pass: c("Pass"), fail: c("Fail"), blocked: c("Blocked"), na: c("Not Applicable") };
});
fs.writeFileSync(path.join(R, "stats.json"), JSON.stringify({ stats, bugs: { total: bugs.length, Critical: sev("Critical"), High: sev("High"), Medium: sev("Medium"), Low: sev("Low") }, modules }, null, 2));
console.log(JSON.stringify(stats), "bugs", bugs.length);
