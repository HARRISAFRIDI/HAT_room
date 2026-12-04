// Prepares the isolated QA database: question bank, a past paper, a lesson and two students.
const { request } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { API, ADMIN, PASSWORD, email, STATE } = require("./test-data");

const LETTERS = ["A", "B", "C", "D"];

function bank(subjectLabel, count, offset = 0) {
  const out = [];
  for (let i = 1; i <= count; i++) {
    const ans = LETTERS[(i + offset) % 4];
    out.push(
      `${i}. QA ${subjectLabel} question ${i}: which option is marked correct?\n` +
        `A) alpha${i} B) beta${i} C) gamma${i} D) delta${i}\nAnswer: ${ans}\nExplanation: QA explanation ${i}.\n`,
    );
  }
  return out.join("\n");
}

module.exports = async (config) => {
  const baseURL = config.projects[0].use.baseURL;
  fs.mkdirSync(path.dirname(STATE), { recursive: true });

  const admin = await request.newContext({ baseURL });
  const r = await admin.post(`${API}/auth/login`, { data: ADMIN, headers: { "x-vercel-forwarded-for": "10.200.0.1" } });
  if (!r.ok()) throw new Error(`Admin login failed (${r.status()}). Is the QA stack running?`);
  await admin.storageState({ path: path.join(path.dirname(STATE), ".admin.json") });

  const already = await admin.get(`${API}/admin/questions?status=published&page_size=1`);
  if ((await already.json()).total < 50) {
    const sets = [
      ["HAT", "english-verbal", "English", 0],
      ["HAT", "analytical", "Analytical", 1],
      ["HAT", "quantitative", "Quantitative", 2],
      ["USAT", "english-verbal", "English", 3],
      ["USAT", "quantitative", "Quantitative", 0],
      ["USAT", "physics", "Physics", 1],
      ["USAT", "chemistry", "Chemistry", 2],
      ["USAT", "mathematics", "Mathematics", 3],
    ];
    for (const [exam, subject, label, off] of sets) {
      const res = await admin.post(`${API}/admin/questions/import`, {
        multipart: {
          file: { name: `${exam}-${subject}.txt`, mimeType: "text/plain", buffer: Buffer.from(bank(`${exam} ${label}`, 12, off)) },
          exam,
          subject,
          dry_run: "false",
        },
      });
      if (!res.ok()) throw new Error(`Import ${exam}/${subject} failed: ${res.status()} ${await res.text()}`);
    }
    const pub = await admin.post(`${API}/admin/questions/publish-drafts`, { data: { mode: "all" } });
    if (!pub.ok()) throw new Error(`Publish failed: ${await pub.text()}`);

    // A past paper for HAT-I, published.
    await admin.post(`${API}/admin/questions/import`, {
      multipart: {
        file: { name: "pp.txt", mimeType: "text/plain", buffer: Buffer.from(bank("HAT Past paper", 6, 1)) },
        category: "HAT-I",
        purpose: "past_paper",
        paper_title: "QA HAT-I Past Paper 2024",
        paper_year: "2024",
        publish: "true",
        dry_run: "false",
      },
    });
    // A lesson, published.
    await admin.post(`${API}/admin/lessons/import`, {
      multipart: {
        file: {
          name: "lesson.txt",
          mimeType: "text/plain",
          buffer: Buffer.from("Subject: Quantitative Reasoning\nLesson: QA Percentages\nTip: 20% of 150 is 30.\nExample: 10% of 50 is 5.\n"),
        },
        exam: "HAT",
        publish: "true",
        dry_run: "false",
      },
    });
  }

  // Two onboarded students (HAT-I).
  const students = {};
  for (const [key, ip] of [["A", "10.201.0.1"], ["B", "10.201.0.2"]]) {
    const ctx = await request.newContext({ baseURL });
    const e = email(key.toLowerCase());
    const reg = await ctx.post(`${API}/auth/register`, {
      data: { full_name: `QA Student ${key}`, email: e, password: PASSWORD, target_exam: "HAT" },
      headers: { "x-vercel-forwarded-for": ip },
    });
    if (!reg.ok()) throw new Error(`Register ${key} failed: ${await reg.text()}`);
    await ctx.patch(`${API}/me`, { data: { preferred_category: "HAT-I" } });
    const me = await (await ctx.get(`${API}/me`)).json();
    const file = path.join(path.dirname(STATE), `.student${key}.json`);
    await ctx.storageState({ path: file });
    students[key] = { email: e, id: me.id, storage: file };
    await ctx.dispose();
  }
  fs.writeFileSync(STATE, JSON.stringify({ students, adminStorage: path.join(path.dirname(STATE), ".admin.json") }, null, 2));
  await admin.dispose();
};
