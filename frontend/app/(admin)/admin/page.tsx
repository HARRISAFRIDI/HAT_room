import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  FilePen,
  FileUp,
  PenLine,
  ScrollText,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { Columns, Donut, HBars } from "@/features/admin/charts";
import { McqBreakdown, type BankStatusRow } from "@/features/admin/mcq-breakdown";
import { FEATURE, OTHER, examColor, foldSlices, shortDay, type FeatureKey } from "@/features/admin/student-meta";
import type { Taxonomy } from "@/features/admin/types";
import { subjectsForExam } from "@/features/admin/types";
import { pageApi } from "@/lib/api/server";
import { cn } from "@/lib/utils";

interface Stats {
  students: number;
  new_students_7d: number;
  published: number;
  drafts: number;
  attempts: number;
  attempts_24h: number;
  essays_pending: number;
  mocks: number;
  past_papers: number;
  lessons: number;
  lesson_drafts: number;
  decks: number;
  bank: { exam: string; subject: string; count: number }[];
  bank_status?: BankStatusRow[];
  activity?: { day: string; n: number }[];
  modes?: { feature: string; n: number }[];
  students_by_exam?: { exam: string | null; n: number }[];
}

const fmt = (n: number) => n.toLocaleString("en-US");

function greeting() {
  const h = (new Date().getUTCHours() + 5) % 24; // Pakistan time
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function AdminHome() {
  const [s, tax] = await Promise.all([
    pageApi<Stats>("/admin/stats", {}, "/admin"),
    pageApi<Taxonomy>("/admin/taxonomy", {}, "/admin"),
  ]);

  const kpis = [
    { label: "Students", value: s.students, sub: `+${fmt(s.new_students_7d)} this week`, icon: Users, tone: "blue" },
    { label: "Published MCQs", value: s.published, sub: "in the practice bank", icon: CheckCircle2, tone: "emerald" },
    { label: "Draft MCQs", value: s.drafts, sub: s.drafts ? "waiting for review" : "all reviewed", icon: FilePen, tone: "amber" },
    { label: "Past papers", value: s.past_papers, sub: "published", icon: ScrollText, tone: "violet" },
    { label: "Lessons", value: s.lessons, sub: s.lesson_drafts ? `${s.lesson_drafts} drafts` : "published", icon: BookOpen, tone: "sky" },
    { label: "Attempts today", value: s.attempts_24h, sub: `${fmt(s.attempts)} in total`, icon: Zap, tone: "rose" },
  ] as const;

  // What needs the admin now, most urgent first.
  const published = new Map(s.bank.map((b) => [`${b.exam}|${b.subject}`, b.count]));
  const empty = tax.exams.flatMap((e) =>
    subjectsForExam(tax, e.id)
      .filter((sub) => !published.get(`${e.code}|${sub.name}`))
      .map((sub) => `${e.code} ${sub.name}`),
  );
  const attention = [
    s.essays_pending > 0 && {
      tag: "Needs grading", tone: "rose", title: `${s.essays_pending} essay${s.essays_pending === 1 ? "" : "s"} submitted`,
      body: "Students are waiting for their essay marks.", href: "/admin/essays", cta: "Grade now",
    },
    s.drafts > 0 && {
      tag: "Drafts", tone: "blue", title: `${fmt(s.drafts)} draft MCQs waiting for approval`,
      body: "Students only see published questions.", href: "/admin/questions?status=draft", cta: "Review",
    },
    s.lesson_drafts > 0 && {
      tag: "Lessons", tone: "violet", title: `${s.lesson_drafts} lesson${s.lesson_drafts === 1 ? "" : "s"} not published yet`,
      body: "Check the preview, then publish them to Learn.", href: "/admin/lessons", cta: "Open",
    },
    s.past_papers === 0 && {
      tag: "Past papers", tone: "amber", title: "No past paper is published yet",
      body: "Past papers are what students value most. Upload one from Import.", href: "/admin/import?purpose=past_paper", cta: "Upload",
    },
    empty.length > 0 && {
      tag: "Missing content", tone: "amber", title: `${empty.length} subject${empty.length === 1 ? " has" : "s have"} no published MCQs`,
      body: empty.slice(0, 4).join(", ") + (empty.length > 4 ? "…" : ""), href: "/admin/import", cta: "Import",
    },
  ].filter(Boolean) as { tag: string; tone: keyof typeof TAG; title: string; body: string; href: string; cta: string }[];

  const byExam = tax.exams.map((e) => {
    const rows = s.bank.filter((b) => b.exam === e.code);
    const max = Math.max(1, ...rows.map((r) => r.count));
    return { exam: e, rows, max, total: rows.reduce((a, r) => a + r.count, 0) };
  });

  const activity = s.activity ?? [];
  const week = activity.slice(-7).reduce((a, d) => a + d.n, 0);
  const lastWeek = activity.slice(0, 7).reduce((a, d) => a + d.n, 0);
  const modeSlices = foldSlices(
    (s.modes ?? []).map((m) => {
      const f = FEATURE[m.feature as FeatureKey];
      return { label: f?.label ?? m.feature, value: m.n, color: f?.color ?? OTHER };
    }),
  );
  const examSlices = (s.students_by_exam ?? [])
    .map((e) => ({ label: e.exam ?? "Not chosen", value: e.n, color: examColor(e.exam) }))
    .filter((e) => e.value > 0)
    .sort((a, b) => b.value - a.value);

  const quick = [
    { href: "/admin/import", icon: FileUp, title: "Import MCQs", body: "PDF, Word, TXT, CSV or Excel for practice, quizzes and mocks.", cta: "Launch import", tone: "blue" },
    { href: "/admin/import?purpose=past_paper", icon: ScrollText, title: "Upload past paper", body: "A real test paper students solve under exam timing.", cta: "Add paper", tone: "violet" },
    { href: "/admin/import?purpose=lesson", icon: BookOpen, title: "Upload lesson", body: "DOCX or TXT with tips, tricks, definitions and examples.", cta: "Add lesson", tone: "sky" },
    { href: "/admin/mocks", icon: ClipboardList, title: "New mock test", body: "Freeze a full paper built from the official weightage.", cta: "Build mock", tone: "emerald" },
    { href: "/admin/decks", icon: Brain, title: "Flashcard deck", body: "Vocabulary, formulas and facts with spaced repetition.", cta: "Build deck", tone: "indigo" },
    { href: "/admin/essays", icon: PenLine, title: "Grade essays", body: "Mark USAT argument and narrative essays.", cta: `Open queue${s.essays_pending ? ` (${s.essays_pending})` : ""}`, tone: "rose" },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section className="relative overflow-hidden rounded-2xl hero-surface px-6 py-7 text-white sm:px-8">
        <span className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" aria-hidden />
        <span className="pointer-events-none absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-indigo-400/20" aria-hidden />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{greeting()}, Admin</h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" aria-hidden />
                {fmt(s.drafts)} drafts waiting · {s.essays_pending} essays to grade
              </span>
            </div>
            <p className="mt-2 max-w-2xl text-sm text-blue-100 sm:text-base">
              Your {tax.exams.map((e) => e.code).join(", ").replace(/, ([^,]*)$/, " & $1")} content at a glance: question bank, past papers, lessons and student activity.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/import" className="inline-flex h-10 items-center gap-2 rounded-lg bg-white/15 px-4 text-sm font-semibold ring-1 ring-white/30 transition-colors hover:bg-white/25">
              <FileUp className="h-4 w-4" aria-hidden /> Import content
            </Link>
            <Link href="/admin/questions/new" className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50">
              <Sparkles className="h-4 w-4" aria-hidden /> Add question
            </Link>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section className="stagger grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6" aria-label="Key numbers">
        {kpis.map(({ label, value, sub, icon: Icon, tone }) => (
          <div key={label} className="lift relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
            <span className={cn("absolute inset-x-0 top-0 h-[3px]", KPI[tone].bar)} aria-hidden />
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", KPI[tone].chip)}>
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <p className="tabular mt-2 text-[28px] font-bold leading-9 tracking-tight text-slate-900">{fmt(value)}</p>
            <p className={cn("mt-0.5 text-xs font-medium", KPI[tone].text)}>{sub}</p>
          </div>
        ))}
      </section>

      {/* Charts */}
      <section className="stagger grid gap-6 lg:grid-cols-[1.5fr_1fr_1fr]" aria-label="Activity charts">
        <div className="lift rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Tests started, last 14 days</h2>
              <p className="text-sm text-slate-500">Practice, quizzes, mocks and past papers</p>
            </div>
            <div className="text-right">
              <p className="tabular text-xl font-bold text-slate-900">{fmt(week)}</p>
              <p className={cn("text-xs font-semibold", week >= lastWeek ? "text-emerald-700" : "text-rose-700")}>
                {week >= lastWeek ? "▲" : "▼"} {fmt(Math.abs(week - lastWeek))} vs week before
              </p>
            </div>
          </header>
          <div className="px-5 py-5">
            <Columns data={activity.map((d) => ({ key: d.day, label: shortDay(d.day), value: d.n }))} unit={["test", "tests"]} tickEvery={3} />
          </div>
        </div>
        <div className="lift rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <header className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">What students use</h2>
            <p className="text-sm text-slate-500">Tests started in the last 30 days</p>
          </header>
          <div className="px-5 py-5">
            {modeSlices.length ? <Donut data={modeSlices} centerLabel="tests" stacked /> : <p className="py-10 text-center text-sm text-slate-500">No tests in 30 days</p>}
          </div>
        </div>
        <div className="lift rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <header className="border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">Students by test</h2>
            <p className="text-sm text-slate-500">The test each student is preparing for</p>
          </header>
          <div className="px-5 py-5">
            {examSlices.length ? <Donut data={examSlices} centerLabel="students" stacked /> : <p className="py-10 text-center text-sm text-slate-500">No students yet</p>}
          </div>
        </div>
      </section>

      {s.bank_status && (
        <McqBreakdown
          exams={tax.exams}
          categories={tax.categories}
          subjects={tax.subjects}
          blueprints={tax.blueprints}
          rows={s.bank_status}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        {/* Needs attention */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">Needs your attention</h2>
              {attention.length > 0 && (
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-600">{attention.length}</span>
              )}
            </div>
          </header>
          {attention.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" aria-hidden />
              </span>
              <p className="mt-3 font-semibold text-slate-900">All caught up</p>
              <p className="mt-1 text-sm text-slate-500">No drafts, essays or gaps need you right now.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {attention.map((a) => (
                <li key={a.title}>
                  <Link href={a.href} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-slate-50">
                    <div className="min-w-0 flex-1">
                      <span className={cn("inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide", TAG[a.tone])}>{a.tag}</span>
                      <p className="mt-1.5 truncate font-semibold text-slate-900">{a.title}</p>
                      <p className="truncate text-sm text-slate-500">{a.body}</p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-700">
                      {a.cta} <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Bank by subject */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
          <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Question bank by subject</h2>
              <p className="text-sm text-slate-500">Published MCQs students can practise</p>
            </div>
            <span className="tabular rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{fmt(s.published)} total</span>
          </header>
          <div className="space-y-6 px-5 py-5">
            {byExam.map(({ exam, rows, max, total }) => (
              <div key={exam.id}>
                <div className="mb-3 flex items-center justify-between">
                  <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                    <span className="h-2 w-2 rounded-full" style={{ background: examColor(exam.code) }} aria-hidden />
                    {exam.code} · {exam.name}
                  </p>
                  <span className="tabular text-xs font-medium text-slate-500">{fmt(total)}</span>
                </div>
                <HBars
                  data={rows.map((r) => ({ label: r.subject, value: r.count }))}
                  color={examColor(exam.code)}
                  max={max}
                  empty="Nothing published yet."
                />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Quick actions */}
      <section>
        <div className="mb-3">
          <h2 className="text-base font-semibold text-slate-900">Quick actions</h2>
          <p className="text-sm text-slate-500">Everything you add most often</p>
        </div>
        <div className="stagger grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
          {quick.map(({ href, icon: Icon, title, body, cta, tone }) => (
            <Link
              key={title}
              href={href}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-[border-color,transform] hover:-translate-y-0.5 hover:border-slate-300"
            >
              <span className={cn("grid h-11 w-11 place-items-center rounded-xl text-white", QUICK[tone])}>
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-4 font-semibold text-slate-900">{title}</p>
              <p className="mt-1 flex-1 text-sm text-slate-500">{body}</p>
              <span className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3 text-sm font-semibold text-blue-700">
                {cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <LinkButton href="/admin/students" variant="secondary" size="sm">
          <Users className="h-4 w-4" aria-hidden /> Manage students
        </LinkButton>
      </div>
    </div>
  );
}

const KPI = {
  blue: { bar: "bg-blue-500", chip: "bg-blue-50 text-blue-600", text: "text-blue-700" },
  emerald: { bar: "bg-emerald-500", chip: "bg-emerald-50 text-emerald-600", text: "text-emerald-700" },
  amber: { bar: "bg-amber-500", chip: "bg-amber-50 text-amber-600", text: "text-amber-700" },
  violet: { bar: "bg-indigo-500", chip: "bg-indigo-50 text-indigo-600", text: "text-indigo-700" },
  sky: { bar: "bg-sky-500", chip: "bg-sky-50 text-sky-600", text: "text-sky-700" },
  rose: { bar: "bg-rose-500", chip: "bg-rose-50 text-rose-600", text: "text-rose-700" },
} as const;

const TAG = {
  rose: "bg-rose-50 text-rose-700",
  blue: "bg-blue-50 text-blue-700",
  violet: "bg-indigo-50 text-indigo-700",
  amber: "bg-amber-50 text-amber-800",
} as const;

const QUICK = {
  blue: "bg-forest-900",
  violet: "bg-indigo-600",
  sky: "bg-sky-600",
  emerald: "bg-teal-600",
  indigo: "bg-indigo-600",
  rose: "bg-rose-600",
} as const;
