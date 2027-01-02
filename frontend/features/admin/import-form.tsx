"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  ListChecks,
  ScrollText,
  Sparkles,
  UploadCloud,
} from "lucide-react";

import { Button, LinkButton } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { LessonBody, type LessonBlock } from "@/features/learn/lesson-body";
import { ApiError, api, errorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

import { type Taxonomy } from "./types";

export type Purpose = "bank" | "past_paper" | "lesson";

interface McqSummary {
  total_rows: number;
  valid: number;
  invalid: number;
  errors: { row: number | string; message: string }[];
  /** Repeated questions that are left out of the import. */
  skipped: number;
  skipped_rows: { row: number | string; stem: string; reason: string }[];
  /** Past paper only: questions already on the site that the paper links instead of copying. */
  reused: number;
  new_topics: string[];
  warnings: string[];
  kind: "sheet" | "document";
  subjects: { name: string; count: number }[];
  preview: { stem: string; subject: string; auto: boolean; options: Record<string, string>; correct: string; explanation: string | null }[];
  batch: string | null;
  inserted: number;
  paper_id: number | null;
  published?: boolean;
}

interface LessonSummary {
  lessons: number;
  warnings: string[];
  preview: { title: string; subject: string; auto: boolean; summary: string | null; minutes: number; blocks: number; kinds: string[]; body: LessonBlock[] }[];
  created: number[];
  inserted: number;
  published?: boolean;
}

const PURPOSES: { key: Purpose; title: string; body: string; icon: typeof ListChecks; tone: string }[] = [
  { key: "bank", title: "Practice, quizzes & mocks", body: "MCQs for the question bank", icon: ListChecks, tone: "bg-forest-50 text-forest-900 ring-1 ring-inset ring-forest-100" },
  { key: "past_paper", title: "Past paper", body: "A real paper, solved timed", icon: ScrollText, tone: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-100" },
  { key: "lesson", title: "Learning lesson", body: "Tips, tricks & explanations", icon: BookOpen, tone: "bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-100" },
];

const MCQ_ACCEPT = ".pdf,.docx,.doc,.txt,.csv,.xlsx";
const LESSON_ACCEPT = ".docx,.txt";
const DOCS = [".pdf", ".docx", ".doc", ".txt"];
const isDoc = (f: File | null | undefined) => !!f && DOCS.some((ext) => f.name.toLowerCase().endsWith(ext));

/** Each file must be under 5 MB; any number of files can be imported at once. */
const MAX_FILE_MB = 5;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
/** Bigger files skip the API body (Vercel caps it near 4.5 MB) and go via storage. */
const DIRECT_MAX_BYTES = 4 * 1024 * 1024;

const fmtSize = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Puts a 4-5 MB import file in temporary storage and returns its path. */
async function uploadForImport(file: File): Promise<string> {
  const { upload_url, path } = await api<{ upload_url: string; path: string }>("/admin/imports/upload-url", {
    method: "POST",
    body: { filename: file.name, size_bytes: file.size },
  });
  const fd = new FormData();
  fd.append("cacheControl", "3600");
  fd.append("", file);
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(upload_url, { method: "PUT", body: fd, headers: { "x-upsert": "false" } });
      if (!res.ok) throw new Error(`Upload of ${file.name} failed (${res.status})`);
      return path;
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(`Upload of ${file.name} failed`);
}

interface Item {
  file: File;
  mcq?: McqSummary;
  lesson?: LessonSummary;
  error?: string;
}

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
        <span className="tabular grid h-6 w-6 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">{n}</span>
        {title}
        {hint && <span className="font-normal text-slate-500">· {hint}</span>}
      </p>
      {children}
    </div>
  );
}

export function ImportForm({ taxonomy, initialPurpose = "bank" }: { taxonomy: Taxonomy; initialPurpose?: Purpose }) {
  const [purpose, setPurpose] = useState<Purpose>(initialPurpose);
  const [examId, setExamId] = useState<number | null>(null);
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const [publishedBatches, setPublishedBatches] = useState<string[]>([]);
  const storagePaths = useRef(new Map<File, string>());
  const [answerFile, setAnswerFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [duration, setDuration] = useState("");
  const [heldOn, setHeldOn] = useState("");
  const [heldTime, setHeldTime] = useState("");
  const [publishNow, setPublishNow] = useState(true);
  const [createTopics, setCreateTopics] = useState(true);
  const [skipInvalid, setSkipInvalid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"check" | "import" | "publish" | "bank" | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const exam = taxonomy.exams.find((e) => e.id === examId) ?? null;
  const categories = taxonomy.categories.filter((c) => c.exam_id === examId && c.is_active);
  const cat = taxonomy.categories.find((c) => c.code === category) ?? null;
  const subjects = useMemo(() => {
    const catIds = cat ? [cat.id] : categories.map((c) => c.id);
    const ids = new Set(taxonomy.blueprints.filter((b) => catIds.includes(b.category_id)).map((b) => b.subject_id));
    return taxonomy.subjects.filter((s) => ids.has(s.id));
  }, [taxonomy, cat, categories]);
  const subjectObj = taxonomy.subjects.find((s) => s.slug === subject);
  const topics = taxonomy.topics.filter((t) => t.subject_id === subjectObj?.id && t.is_active);
  const file = files[0] ?? null;
  const single = files.length === 1;
  const doc = single && isDoc(file);
  const isLesson = purpose === "lesson";
  const multiple = purpose !== "past_paper";
  const mcq = single ? (items[0]?.mcq ?? null) : null;
  const lesson = single ? (items[0]?.lesson ?? null) : null;

  function reset() {
    setItems([]);
    setPublishedBatches([]);
    setError(null);
    setDone(null);
  }

  function choosePurpose(p: Purpose) {
    setPurpose(p);
    setFiles([]);
    setRejected([]);
    reset();
  }

  function pickFiles(list: FileList | null) {
    const all = Array.from(list ?? []);
    const ok = all.filter((f) => f.size < MAX_FILE_BYTES);
    setRejected(all.filter((f) => f.size >= MAX_FILE_BYTES).map((f) => `${f.name} (${fmtSize(f.size)})`));
    setFiles(multiple ? ok : ok.slice(0, 1));
    reset();
  }

  /** Adds a file to the form directly, or via storage when it is too big for the request body. */
  async function attach(fd: FormData, field: "file" | "answer_file", f: File) {
    if (f.size <= DIRECT_MAX_BYTES) {
      fd.set(field, f);
      return;
    }
    let path = storagePaths.current.get(f);
    if (!path) {
      path = await uploadForImport(f);
      storagePaths.current.set(f, path);
    }
    fd.set(`${field}_path`, path);
  }

  const missing =
    !exam ? "Choose the test first." :
    purpose === "past_paper" && !cat ? "Choose the category of this past paper." :
    isLesson && !cat ? "Choose the category these lessons are for. Only that category's students will see them." :
    purpose === "past_paper" && title.trim().length < 2 ? "Give the past paper a title." :
    files.length === 0 ? "Choose a file." : null;

  /** Files whose check found something to import (invalid rows only block a file unless skipped). */
  const importable = items.filter((it) =>
    isLesson ? (it.lesson?.lessons ?? 0) > 0 : !!it.mcq && it.mcq.valid > 0 && (it.mcq.invalid === 0 || skipInvalid),
  );
  const checked = items.length === files.length && files.length > 0;
  const imported = items.some((it) => (it.mcq?.batch ?? null) !== null || (it.lesson?.inserted ?? 0) > 0);
  const totalValid = importable.reduce((a, it) => a + (isLesson ? (it.lesson?.lessons ?? 0) : (it.mcq?.valid ?? 0)), 0);

  async function run(dryRun: boolean) {
    if (missing || !exam) return;
    setBusy(dryRun ? "check" : "import");
    setError(null);
    setDone(null);
    // Check every chosen file; import only the files whose check passed.
    const targets = dryRun ? files.map((f) => ({ file: f }) as Item) : importable;
    const out: Item[] = dryRun ? [] : items.map((it) => ({ ...it }));
    for (let i = 0; i < targets.length; i++) {
      const f = targets[i].file;
      if (targets.length > 1) setProgress(`${dryRun ? "Checking" : "Importing"} ${i + 1} of ${targets.length}: ${f.name}`);
      const res = await runOne(f, dryRun, exam.code);
      if (!dryRun) storagePaths.current.delete(f); // the server removes the temporary upload
      if (dryRun) out.push(res);
      else out[out.findIndex((it) => it.file === f)] = res;
      setItems([...out]);
    }
    setProgress(null);
    setBusy(null);
    const failed = out.filter((it) => it.error);
    if (failed.length === 1 && out.length === 1) setError(failed[0].error!);
    else if (failed.length) setError(`${failed.length} of ${out.length} files have problems. See each file below.`);
  }

  async function runOne(f: File, dryRun: boolean, examCode: string): Promise<Item> {
    const fd = new FormData();
    fd.set("dry_run", String(dryRun));
    fd.set("exam", examCode);
    if (category) fd.set("category", category);
    if (subject) fd.set("subject", subject);
    try {
      await attach(fd, "file", f);
      if (isLesson) {
        if (title.trim()) fd.set("title", title.trim());
        fd.set("publish", String(publishNow));
        return { file: f, lesson: await api<LessonSummary>("/admin/lessons/import", { method: "POST", body: fd }) };
      } else {
        fd.set("purpose", purpose);
        if (doc && answerFile) await attach(fd, "answer_file", answerFile);
        if (topic) fd.set("topic", topic);
        if (purpose === "past_paper") {
          fd.set("paper_title", title.trim());
          if (year) fd.set("paper_year", year);
          if (duration) fd.set("paper_duration", duration);
          if (heldOn) fd.set("paper_date", heldOn);
          if (heldTime) fd.set("paper_time", heldTime);
          fd.set("publish", String(publishNow));
        }
        fd.set("create_topics", String(createTopics));
        fd.set("skip_invalid", String(skipInvalid));
        return { file: f, mcq: await api<McqSummary>("/admin/questions/import", { method: "POST", body: fd }) };
      }
    } catch (e) {
      const details = e instanceof ApiError && e.code === "import_has_errors" && e.details ? (e.details as McqSummary) : undefined;
      return { file: f, mcq: details, error: errorMessage(e) };
    }
  }

  async function publish(kind: "bank" | "paper" | "lessons" | "paper_bank", batch?: string) {
    setBusy(kind === "paper_bank" ? "bank" : "publish");
    setError(null);
    try {
      if (kind === "lessons") {
        const ids = items.flatMap((it) => it.lesson?.created ?? []);
        const r = await api<{ updated: number }>("/admin/lessons/publish", { method: "POST", body: { ids } });
        setDone(`${r.updated} lesson${r.updated === 1 ? "" : "s"} published. Students see them in Learn now.`);
      } else if (kind === "paper" && mcq?.paper_id) {
        await api(`/admin/mock-tests/${mcq.paper_id}`, { method: "PATCH", body: { status: "published" } });
        setDone(`Past paper published. ${cat?.name ?? ""} students can solve it now.`);
      } else {
        // One batch, or every imported batch that is not published yet.
        const batches = batch
          ? [batch]
          : items.map((it) => it.mcq?.batch).filter((b): b is string => !!b && !publishedBatches.includes(b));
        let updated = 0;
        for (const b of batches) {
          updated += (await api<{ updated: number }>("/admin/questions/bulk-status", { method: "POST", body: { batch: b, status: "published" } })).updated;
        }
        setPublishedBatches((prev) => [...prev, ...batches]);
        setDone(kind === "paper_bank" ? `${updated} questions also added to the practice bank.` : `${updated} published. Students can practise them now.`);
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void run(true);
  }

  const FileIcon = file ? (isDoc(file) ? FileText : FileSpreadsheet) : UploadCloud;
  const accepts = isLesson ? "DOCX · TXT" : "PDF · DOCX · DOC · TXT · CSV · XLSX";

  return (
    <div className="space-y-6">
      {/* What are you uploading? */}
      <div role="radiogroup" aria-label="What are you uploading?" className="grid gap-3 sm:grid-cols-3">
        {PURPOSES.map(({ key, title: t, body, icon: Icon, tone }) => {
          const on = purpose === key;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => choosePurpose(key)}
              className={cn(
                "flex items-center gap-3 rounded-2xl border bg-white p-4 text-left transition-colors",
                on ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200 hover:border-slate-300",
              )}
            >
              <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl", tone)}>
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-slate-900">{t}</span>
                <span className="block text-sm text-slate-500">{body}</span>
              </span>
              <span className={cn("ml-auto h-4 w-4 shrink-0 rounded-full border-2", on ? "border-blue-600 bg-blue-600 shadow-[inset_0_0_0_2px_white]" : "border-slate-300")} aria-hidden />
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] sm:p-6">
          <Step n={1} title="Test">
            <div className="grid grid-cols-2 gap-2">
              {taxonomy.exams.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={examId === e.id}
                  onClick={() => {
                    setExamId(e.id);
                    setCategory("");
                    setSubject("");
                    setTopic("");
                    reset();
                  }}
                  className={cn(
                    "rounded-xl border px-4 py-3 text-left transition-colors",
                    examId === e.id ? "border-blue-500 bg-blue-50 text-blue-800" : "border-slate-200 hover:border-slate-300",
                  )}
                >
                  <span className="block font-bold">{e.code}</span>
                  <span className="block truncate text-xs text-slate-500">{e.name}</span>
                </button>
              ))}
            </div>
          </Step>

          <Step n={2} title="Category" hint={purpose === "past_paper" || isLesson ? "required" : "optional"}>
            <Select
              aria-label="Category"
              value={category}
              disabled={!exam}
              onChange={(e) => {
                setCategory(e.target.value);
                setSubject("");
                setTopic("");
                reset();
              }}
            >
              <option value="">{purpose === "past_paper" || isLesson ? "Choose category…" : `All ${exam?.code ?? ""} categories`}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.code}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Step>

          <Step n={3} title="Subject" hint="optional">
            <Select
              aria-label="Subject"
              value={subject}
              disabled={!exam}
              onChange={(e) => {
                setSubject(e.target.value);
                setTopic("");
                reset();
              }}
            >
              <option value="">{isLesson ? "Detect automatically (or general tips)" : "Detect automatically"}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </Select>
            <p className="mt-1.5 text-xs text-slate-500">
              Leave empty for a mixed paper: headings like <i>Quantitative Reasoning</i> or <i>Section 2: Physics</i> and keywords decide each{" "}
              {isLesson ? "lesson's" : "question's"} subject.
            </p>
          </Step>

          {purpose === "past_paper" && (
            <div className="space-y-3 rounded-xl bg-amber-50/60 p-4 ring-1 ring-amber-200">
              <Field label="Paper title" htmlFor="ptitle">
                <Input id="ptitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={`e.g. ${cat?.name ?? "HAT-ENGINEERING (MS, MPhil, PhD)"} Past Paper 2024`} maxLength={160} />
              </Field>
              <p className="text-xs font-semibold text-amber-900">Optional details students will see on the paper</p>
              <div className="grid gap-3 sm:grid-cols-4">
                <Field label="Year" htmlFor="pyear">
                  <Input id="pyear" type="number" min={1990} max={2100} value={year} onChange={(e) => setYear(e.target.value)} placeholder="2024" />
                </Field>
                <Field label="Test date" htmlFor="pdate">
                  <Input
                    id="pdate"
                    type="date"
                    value={heldOn}
                    onChange={(e) => {
                      setHeldOn(e.target.value);
                      if (e.target.value && !year) setYear(e.target.value.slice(0, 4));
                    }}
                  />
                </Field>
                <Field label="Test time" htmlFor="ptime">
                  <Input id="ptime" type="time" value={heldTime} onChange={(e) => setHeldTime(e.target.value)} />
                </Field>
                <Field label="Time limit (min)" htmlFor="pdur">
                  <Input id="pdur" type="number" min={1} max={600} value={duration} onChange={(e) => setDuration(e.target.value)} placeholder={cat ? String(cat.mcq_duration_min) : "120"} />
                </Field>
              </div>
            </div>
          )}
          {isLesson && (
            <Field label="Lesson title (optional)" htmlFor="ltitle" hint="Used when the file has one lesson. Files with 'Lesson:' lines or Heading 1 titles become several lessons.">
              <Input id="ltitle" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Percentages made easy" maxLength={200} />
            </Field>
          )}

          <Step n={4} title={multiple ? "Files" : "File"} hint={multiple ? "select one or many" : undefined}>
            <label
              htmlFor="file"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center transition-colors hover:border-blue-500 hover:bg-blue-50/40"
            >
              <FileIcon className={file ? "h-8 w-8 text-blue-600" : "h-8 w-8 text-slate-400"} aria-hidden />
              <span className="font-semibold text-slate-900">
                {files.length > 1
                  ? `${files.length} files selected`
                  : file
                    ? file.name
                    : isLesson
                      ? "Choose DOCX or TXT lessons"
                      : multiple
                        ? "Choose question files"
                        : "Choose a question file"}
              </span>
              <span className="text-xs text-slate-500">
                {files.length > 1
                  ? `${fmtSize(files.reduce((a, f) => a + f.size, 0))} in total · click to choose again`
                  : file
                    ? fmtSize(file.size)
                    : `${accepts} · each file under ${MAX_FILE_MB} MB${multiple ? " · as many files as you like" : ""}`}
              </span>
              <input
                key={purpose}
                id="file"
                type="file"
                multiple={multiple}
                accept={isLesson ? LESSON_ACCEPT : MCQ_ACCEPT}
                className="sr-only"
                onChange={(e) => pickFiles(e.target.files)}
              />
            </label>
            {files.length > 1 && (
              <ul className="mt-2 max-h-40 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 text-sm">
                {files.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 px-3 py-1.5">
                    <span className="truncate text-slate-700">{f.name}</span>
                    <span className="tabular shrink-0 text-xs text-slate-500">{fmtSize(f.size)}</span>
                  </li>
                ))}
              </ul>
            )}
            {rejected.length > 0 && (
              <Alert className="mt-2">
                Skipped {rejected.length === 1 ? "this file" : `${rejected.length} files`}: each file must be under {MAX_FILE_MB} MB. {rejected.join(", ")}
              </Alert>
            )}
          </Step>

          {!isLesson && doc && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Answer sheet (optional)" htmlFor="answer_file" hint="Only if answers are in a separate file.">
                <Input
                  id="answer_file"
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  className="py-2"
                  onChange={(e) => {
                    const f = e.target.files?.[0] ?? null;
                    if (f && f.size >= MAX_FILE_BYTES) {
                      setAnswerFile(null);
                      setError(`${f.name} is ${fmtSize(f.size)}. Each file must be under ${MAX_FILE_MB} MB.`);
                      e.target.value = "";
                      return;
                    }
                    setAnswerFile(f);
                    reset();
                  }}
                />
              </Field>
              {subjectObj && (
                <Field label="Topic (optional)" htmlFor="topic">
                  <Select id="topic" value={topic} onChange={(e) => { setTopic(e.target.value); reset(); }}>
                    <option value="">No topic</option>
                    {topics.map((t) => (
                      <option key={t.id} value={t.name}>{t.name}</option>
                    ))}
                  </Select>
                </Field>
              )}
            </div>
          )}
          {!isLesson && (
            <div className="space-y-2 text-sm text-slate-700">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={createTopics} onChange={(e) => setCreateTopics(e.target.checked)} className="h-4 w-4 accent-[#2563eb]" />
                Create topics that don&apos;t exist yet
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={skipInvalid} onChange={(e) => setSkipInvalid(e.target.checked)} className="h-4 w-4 accent-[#2563eb]" />
                Skip invalid questions (import only the valid ones)
              </label>
            </div>
          )}

          {(purpose === "past_paper" || isLesson) && (
            <label className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-200">
              <input type="checkbox" checked={publishNow} onChange={(e) => setPublishNow(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#059669]" />
              <span>
                <b>Publish now</b>: students see {isLesson ? "the lessons in Learn" : "the paper in Past Papers"} straight after import.
                Untick to save as a draft and publish later.
              </span>
            </label>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <Button type="submit" variant="secondary" disabled={!!missing || busy !== null} loading={busy === "check"}>
              {files.length > 1 ? `Check ${files.length} files` : "Check file"}
            </Button>
            <Button
              type="button"
              disabled={!!missing || imported || !checked || importable.length === 0 || busy !== null}
              loading={busy === "import"}
              onClick={() => run(false)}
            >
              {isLesson
                ? `${publishNow ? "Publish" : "Save"} ${totalValid || ""} lesson${totalValid === 1 ? "" : "s"}${publishNow ? "" : " as drafts"}`
                : purpose === "past_paper"
                  ? `${publishNow ? "Publish" : "Create"} past paper${totalValid ? ` (${totalValid} MCQs)` : ""}`
                  : `Import ${totalValid ? `${totalValid} questions` : ""} as drafts`}
              {importable.length > 1 && ` from ${importable.length} files`}
            </Button>
            {missing && <span className="text-xs text-slate-500">{missing}</span>}
            {progress && <span className="text-xs font-semibold text-forest-900" role="status">{progress}</span>}
          </div>
        </form>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] sm:p-6" aria-live="polite">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Review &amp; publish</h2>
            <p className="text-sm text-slate-500">Nothing reaches students until you publish it.</p>
          </div>
          {error && <Alert>{error}</Alert>}
          {done && <Alert tone="success">{done}</Alert>}
          {items.length === 0 && !error && <Guide purpose={purpose} />}

          {single && mcq && !isLesson && (
            <McqResult
              s={mcq}
              purpose={purpose}
              busy={busy}
              onPublish={(k) => publish(k, k === "bank" ? (mcq.batch ?? undefined) : undefined)}
              published={!!done || !!mcq.published}
            />
          )}
          {single && lesson && isLesson && <LessonResult s={lesson} busy={busy} onPublish={() => publish("lessons")} published={!!done || !!lesson.published} />}

          {!single && items.length > 0 && (
            <MultiResult
              items={items}
              isLesson={isLesson}
              skipInvalid={skipInvalid}
              busy={busy}
              publishedBatches={publishedBatches}
              lessonsPublished={!!done || items.every((it) => !it.lesson || it.lesson.published)}
              onPublishAll={() => publish(isLesson ? "lessons" : "bank")}
              onPublishBatch={(b) => publish("bank", b)}
            />
          )}
        </section>
      </div>
    </div>
  );
}

function MultiResult({
  items,
  isLesson,
  skipInvalid,
  busy,
  publishedBatches,
  lessonsPublished,
  onPublishAll,
  onPublishBatch,
}: {
  items: Item[];
  isLesson: boolean;
  skipInvalid: boolean;
  busy: string | null;
  publishedBatches: string[];
  lessonsPublished: boolean;
  onPublishAll: () => void;
  onPublishBatch: (batch: string) => void;
}) {
  const found = items.reduce((a, it) => a + (isLesson ? (it.lesson?.lessons ?? 0) : (it.mcq?.total_rows ?? 0)), 0);
  const valid = items.reduce((a, it) => a + (isLesson ? (it.lesson?.lessons ?? 0) : (it.mcq?.valid ?? 0)), 0);
  const invalid = items.reduce((a, it) => a + (it.mcq?.invalid ?? 0), 0);
  const skipped = items.reduce((a, it) => a + (it.mcq?.skipped ?? 0), 0);
  const inserted = items.reduce((a, it) => a + (isLesson ? (it.lesson?.inserted ?? 0) : (it.mcq?.inserted ?? 0)), 0);
  const pending = isLesson
    ? !lessonsPublished && inserted > 0
    : items.some((it) => it.mcq?.batch && !publishedBatches.includes(it.mcq.batch));
  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        <Mini label="Files" value={items.length} />
        <Mini label={isLesson ? "Lessons" : "Valid"} value={valid} tone="text-emerald-600" />
        {isLesson ? <Mini label="Saved" value={inserted} /> : <Mini label="Need fixing" value={invalid} tone={invalid ? "text-rose-600" : undefined} />}
      </div>
      {!isLesson && found > 0 && (
        <p className="text-sm text-slate-500">
          {found} questions found across all files.
          {skipped > 0 && ` ${skipped} repeated ${skipped === 1 ? "question is" : "questions are"} skipped.`}
        </p>
      )}
      {inserted > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="flex flex-1 items-center gap-2 font-semibold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" aria-hidden /> {isLesson ? "Saved" : "Imported"} {inserted} {isLesson ? "lessons" : "questions"}
          </p>
          {pending && (
            <Button size="sm" onClick={onPublishAll} loading={busy === "publish"}>
              Publish all
            </Button>
          )}
          <LinkButton href={isLesson ? "/admin/lessons" : "/admin/questions"} variant="secondary" size="sm">
            {isLesson ? "Open lessons" : "Review questions"}
          </LinkButton>
        </div>
      )}
      <ul className="space-y-2">
        {items.map((it, i) => {
          const s = it.mcq;
          const l = it.lesson;
          const blocked = !isLesson && s && s.invalid > 0 && !skipInvalid && !s.batch;
          return (
            <li key={`${it.file.name}-${i}`} className="rounded-xl border border-slate-200">
              <details>
                <summary className="flex cursor-pointer items-center gap-3 px-3 py-2.5">
                  {it.error || blocked ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                  )}
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">{it.file.name}</span>
                  <span className="tabular shrink-0 text-xs text-slate-500">
                    {isLesson
                      ? `${l?.lessons ?? 0} lesson${l?.lessons === 1 ? "" : "s"}`
                      : s
                        ? `${s.valid} ${s.batch ? "imported" : "new"}${s.skipped ? ` · ${s.skipped} repeated` : ""}${s.invalid ? ` · ${s.invalid} to fix` : ""}`
                        : "failed"}
                  </span>
                  {s?.batch && !publishedBatches.includes(s.batch) && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={(e) => {
                        e.preventDefault();
                        onPublishBatch(s.batch!);
                      }}
                      disabled={busy !== null}
                    >
                      Publish
                    </Button>
                  )}
                </summary>
                <div className="space-y-3 border-t border-slate-100 p-3">
                  {it.error && <Alert>{it.error}</Alert>}
                  {blocked && !it.error && <Alert>Fix the rows below, or tick &ldquo;Skip invalid questions&rdquo; to import only the valid ones.</Alert>}
                  {s && (
                    <>
                      <Repeats s={s} />
                      <Warnings items={s.warnings ?? []} />
                      {s.errors.length > 0 && (
                        <ul className="max-h-40 space-y-1 overflow-y-auto text-sm">
                          {s.errors.map((e) => (
                            <li key={String(e.row)} className="text-slate-600">
                              <span className="font-semibold text-rose-600">{typeof e.row === "number" ? `Row ${e.row}` : e.row}:</span> {e.message}
                            </li>
                          ))}
                        </ul>
                      )}
                      {s.batch && (
                        <Link href={`/admin/questions?batch=${s.batch}`} className="text-sm font-semibold text-forest-900 hover:underline">
                          Review these {s.inserted} questions
                        </Link>
                      )}
                    </>
                  )}
                  {l && (
                    <>
                      <Warnings items={l.warnings} />
                      <ul className="space-y-1 text-sm text-slate-700">
                        {l.preview.map((p, j) => (
                          <li key={j}>
                            {p.title} <span className="text-xs text-slate-500">· {p.subject} · {p.minutes} min</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Mini({ label, value, tone }: { label: string; value: number; tone?: string }) {
  return (
    <div className="rounded-xl bg-slate-50 py-2.5 text-center">
      <p className={cn("tabular text-xl font-bold", tone ?? "text-slate-900")}>{value}</p>
      <p className="text-xs font-medium text-slate-500">{label}</p>
    </div>
  );
}

function Warnings({ items }: { items: string[] }) {
  return (
    <>
      {items.map((w) => (
        <p key={w} className="flex items-start gap-2 text-sm text-amber-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {w}
        </p>
      ))}
    </>
  );
}

function Repeats({ s }: { s: McqSummary }) {
  if (!s.skipped && !s.reused) return null;
  return (
    <div className="space-y-2 text-sm text-slate-600">
      {s.reused > 0 && (
        <p>
          {s.reused} {s.reused === 1 ? "question is" : "questions are"} already on the site. The paper uses {s.reused === 1 ? "that one" : "those"}, so no second copy is made.
        </p>
      )}
      {s.skipped > 0 && (
        <details className="rounded-xl border border-slate-200">
          <summary className="cursor-pointer px-3 py-2 font-semibold text-slate-800">
            {s.valid === 0 && s.invalid === 0
              ? "Nothing new to import: every question is a repeat"
              : `${s.skipped} repeated ${s.skipped === 1 ? "question" : "questions"} skipped`}
          </summary>
          <ul className="max-h-56 divide-y divide-slate-100 overflow-y-auto border-t border-slate-100">
            {s.skipped_rows.map((r, i) => (
              <li key={i} className="px-3 py-2">
                <span className="font-semibold text-amber-700">{typeof r.row === "number" ? `Row ${r.row}` : r.row}:</span> {r.reason}
                <span className="block truncate text-slate-500">{r.stem}</span>
              </li>
            ))}
            {s.skipped > s.skipped_rows.length && <li className="px-3 py-2">and {s.skipped - s.skipped_rows.length} more</li>}
          </ul>
        </details>
      )}
    </div>
  );
}

function McqResult({
  s,
  purpose,
  busy,
  onPublish,
  published,
}: {
  s: McqSummary;
  purpose: Purpose;
  busy: string | null;
  onPublish: (k: "bank" | "paper" | "paper_bank") => void;
  published: boolean;
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Mini label={s.kind === "document" ? "Found" : "Rows"} value={s.total_rows} />
        <Mini label={purpose === "past_paper" ? "In the paper" : "New"} value={s.valid} tone="text-emerald-600" />
        <Mini label="Repeated" value={s.skipped} tone={s.skipped ? "text-amber-700" : undefined} />
        <Mini label="Need fixing" value={s.invalid} tone={s.invalid ? "text-rose-600" : undefined} />
      </div>
      {s.subjects?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {s.subjects.map((x) => (
            <span key={x.name} className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              {x.name} · {x.count}
            </span>
          ))}
        </div>
      )}
      <Repeats s={s} />
      <Warnings items={s.warnings ?? []} />
      {s.new_topics.length > 0 && (
        <p className="text-sm text-slate-600">
          <span className="font-semibold">New topics:</span> {s.new_topics.join(", ")}
        </p>
      )}
      {s.errors.length > 0 && (
        <div className="max-h-56 overflow-y-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-slate-100">
              {s.errors.map((e) => (
                <tr key={String(e.row)}>
                  <td className="tabular w-20 px-3 py-2 font-semibold text-rose-600">{typeof e.row === "number" ? `Row ${e.row}` : e.row}</td>
                  <td className="px-3 py-2 text-slate-600">{e.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!s.batch && s.preview?.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Preview · first {s.preview.length}</p>
          <ol className="space-y-2">
            {s.preview.map((p, i) => (
              <li key={i} className="rounded-xl border border-slate-200 p-3 text-sm">
                <p className="mb-1 flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">{p.subject}</span>
                  {p.auto && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-1.5 py-0.5 font-semibold text-indigo-700">
                      <Sparkles className="h-3 w-3" aria-hidden /> detected
                    </span>
                  )}
                </p>
                <p className="font-semibold text-slate-900">{p.stem}</p>
                <ul className="mt-1.5 grid gap-1 sm:grid-cols-2">
                  {Object.entries(p.options).map(([k, v]) => (
                    <li key={k} className={k === p.correct ? "font-semibold text-emerald-700" : "text-slate-600"}>
                      {k}. {v}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      )}
      {s.batch && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="flex items-center gap-2 font-semibold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" aria-hidden />
            {purpose === "past_paper"
              ? `Past paper ${s.published ? "published" : "created as a draft"} with ${s.inserted} questions`
              : `Imported ${s.inserted} questions as drafts`}
          </p>
          {purpose === "past_paper" && s.published && (
            <p className="mt-1 text-sm font-semibold text-emerald-800">Students of this category can solve it now in Past Papers.</p>
          )}
          {purpose === "past_paper" && (
            <p className="mt-1 text-sm text-slate-600">
              Its questions stay out of the practice bank unless you add them, so students meet them fresh in the paper.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {purpose === "past_paper" && s.paper_id ? (
              <>
                {!published && (
                  <Button size="sm" onClick={() => onPublish("paper")} loading={busy === "publish"}>
                    Publish past paper
                  </Button>
                )}
                <LinkButton href={`/admin/mocks/${s.paper_id}`} variant="secondary" size="sm">
                  Review paper
                </LinkButton>
                <Button size="sm" variant="secondary" onClick={() => onPublish("paper_bank")} loading={busy === "bank"}>
                  Also add to practice bank
                </Button>
              </>
            ) : (
              <>
                <LinkButton href={`/admin/questions?batch=${s.batch}`} variant="secondary" size="sm">
                  Review questions
                </LinkButton>
                {!published && (
                  <Button size="sm" onClick={() => onPublish("bank")} loading={busy === "publish"}>
                    Publish all {s.inserted}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function LessonResult({ s, busy, onPublish, published }: { s: LessonSummary; busy: string | null; onPublish: () => void; published: boolean }) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Mini label="Lessons found" value={s.lessons} tone="text-emerald-600" />
        <Mini label="Total minutes" value={s.preview.reduce((a, p) => a + p.minutes, 0)} />
      </div>
      <Warnings items={s.warnings} />
      {s.inserted > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="flex items-center gap-2 font-semibold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" aria-hidden /> {s.published ? "Published" : "Saved"} {s.inserted} lesson{s.inserted === 1 ? "" : "s"}
            {s.published ? "" : " as drafts"}
          </p>
          {s.published && <p className="mt-1 text-sm font-semibold text-emerald-800">Students see them in Learn now.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {!published && (
              <Button size="sm" onClick={onPublish} loading={busy === "publish"}>
                Publish {s.inserted === 1 ? "lesson" : `all ${s.inserted}`}
              </Button>
            )}
            <LinkButton href="/admin/lessons" variant="secondary" size="sm">
              Open lessons
            </LinkButton>
          </div>
        </div>
      )}
      <ol className="space-y-3">
        {s.preview.map((p, i) => (
          <li key={i} className="rounded-xl border border-slate-200">
            <div className="border-b border-slate-100 px-4 py-3">
              <p className="font-semibold text-slate-900">{p.title}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700">{p.subject}</span>
                {p.auto && <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 font-semibold text-indigo-700">detected</span>}
                {p.minutes} min · {p.blocks} blocks · {p.kinds.join(", ")}
              </p>
            </div>
            <details className="px-4 py-3">
              <summary className="cursor-pointer text-sm font-semibold text-blue-700">Preview how students see it</summary>
              <div className="mt-3">
                <LessonBody blocks={p.body} compact />
              </div>
            </details>
          </li>
        ))}
      </ol>
    </>
  );
}

function Guide({ purpose }: { purpose: Purpose }) {
  if (purpose === "lesson") {
    return (
      <div className="space-y-3 text-sm text-slate-600">
        <p>
          Write lessons in Word or a text file. Start each line with a label and HATroom turns it into a coloured card for students:
        </p>
        <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-sans text-[13px] leading-6 text-slate-700 ring-1 ring-slate-200">{`Lesson: Percentages made easy      (or a Word "Heading 1")
Subject: Quantitative Reasoning    (optional)

## Key idea                         (or "Heading 2")
Concept: the one idea to understand first
Percent means per hundred...

Definition: ...     Tip: ...      Trick: ...
Formula: ...        Remember: ... Note: ...
Analogy: ...        Common mistake: ...
Urdu: ...           (one Urdu line, shown under the tip or note above it)
- bullet points become a neat list

Example: What is 15% of 80?
Solution: 10% = 8, 5% = 4, so 12.   (shown under "Show solution")`}</pre>
        <p className="text-xs text-slate-500">One file can hold many lessons: each <b>Lesson:</b> line (or Heading 1) starts a new one.</p>
      </div>
    );
  }
  return (
    <div className="space-y-3 text-sm text-slate-600">
      {purpose === "past_paper" && (
        <p className="rounded-xl bg-amber-50 p-3 text-amber-900 ring-1 ring-amber-200">
          A past paper is solved by students of the chosen category, timed like the real test, with answers shown only after they submit.
        </p>
      )}
      <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-sans text-[13px] leading-6 text-slate-700 ring-1 ring-slate-200">{`Section 1: English           (headings set the subject)

1. Choose the synonym of CANDID.
A) frank  B) shy  C) angry  D) late
Answer: A
Explanation: Candid = honest.   (optional)

Quantitative Reasoning
2. 20% of 150 is
(a) 20  (b) 25  (c) 30  (d) 35
Ans: c`}</pre>
      <p className="text-xs text-slate-500">
        Answers may also be in an <b>Answer Key</b> at the end (<code>1-B 2-C</code>) or a separate answer-sheet file. Scanned PDFs can&apos;t be read; DOCX works best.
      </p>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <a href="/templates/hatroom-mcq-template.csv" download className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
          <Download className="h-3.5 w-3.5" aria-hidden /> CSV template
        </a>
        <span className="text-slate-500">
          CSV columns: question, option_a…option_d, correct, explanation, difficulty (subject optional).{" "}
          <Link href="/admin/taxonomy" className="font-semibold text-blue-700 hover:underline">View subjects</Link>
        </span>
      </div>
    </div>
  );
}
