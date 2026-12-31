import { StudyAI } from "@/features/ai/tutor";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CalendarCheck,
  CheckCircle2,
  ArrowUpRight,
  Calculator,
  ChevronRight,
  Compass,
  MessagesSquare,
  Trophy,
  FileText,
  Flame,
  History,
  Layers,
  Lock,
  NotebookPen,
  PenLine,
  PlayCircle,
  Sparkles,
  Target,
  Timer,
  Zap,
  ScrollText,
  Star,
} from "lucide-react";

import { EmptyState } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { Ring } from "@/components/ui/ring";
import { DashboardNotice } from "@/features/announcements/dashboard-notice";
import { TaskRow } from "@/features/plans/plan-client";
import { StartButton } from "@/features/prepare/start-button";
import { pageApi, requireUser, serverApi } from "@/lib/api/server";
import type { Announcements, HistoryItem, Overview, Page } from "@/lib/api/types";
import { HUES, scoreTone, type Hue } from "@/lib/palette";
import { MODE_LABEL, cn, formatDate } from "@/lib/utils";

import styles from "./dashboard.module.css";

export const metadata: Metadata = { title: "Dashboard" };

const MODE_ICON: Record<string, { icon: typeof Timer; hue: Hue }> = {
  full_mock: { icon: Timer, hue: HUES.blue },
  section: { icon: Layers, hue: HUES.violet },
  subject: { icon: BookOpen, hue: HUES.emerald },
  topic: { icon: BookOpen, hue: HUES.emerald },
  quiz: { icon: Zap, hue: HUES.sky },
  mistakes: { icon: NotebookPen, hue: HUES.rose },
  essay: { icon: PenLine, hue: HUES.orange },
  past_paper: { icon: ScrollText, hue: HUES.orange },
};

const actionLink = "inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-forest-700 hover:underline";
const MEDALS = [Star, Award, Flame, ScrollText, Target, Compass, Trophy, Zap];
const REC_ICON: Record<string, typeof Timer> = {
  start: Sparkles, weak: Target, mistakes: NotebookPen, new: BookOpen,
  mock: Timer, goal: Zap, plan: CalendarCheck, memorize: Brain, past_paper: ScrollText,
};
const REC_LABEL: Record<string, string> = {
  plan: "Planning", weak: "Focus area", mistakes: "Review", mock: "Timed practice", memorize: "Recall",
};
const REC_CTA: Record<string, string> = {
  plan: "Open study plan", mistakes: "Review mistakes", mock: "Open mocks", memorize: "Review cards", past_paper: "View papers",
};

function subjectIcon(name: string) {
  if (/english|verbal/i.test(name)) return BookOpen;
  if (/math|quantitative|statistics/i.test(name)) return Calculator;
  if (/analytical/i.test(name)) return Brain;
  return Layers;
}

function shortTitle(title: string, category: string) {
  return title.startsWith(category + ": ") ? title.slice(category.length + 2) : title;
}

function resumeHref(h: HistoryItem) {
  return h.status === "in_progress" ? `/attempt/${h.id}` : `/attempt/${h.id}/essays`;
}

function Summit() {
  return (
    <svg className={styles.range} viewBox="0 0 740 260" preserveAspectRatio="none" aria-hidden>
      <circle cx="305" cy="127" r="100" fill="#ffffff0e" stroke="#ffffff22" />
      <circle cx="305" cy="127" r="73" fill="#ffffff15" />
      <circle cx="305" cy="127" r="52" fill="#ffe4a0" />
      <path fill="#84b9e6" d="M0 223 195 98l55 48 48-22 106 60 108-79 67 32 53-54 108 60v117H0Z" />
      <path fill="#487ac0" d="m0 231 206-78 40 12 101-95 66 71 33 11 76 56L740 98v162H0Z" />
      <path fill="#c9e6fb" d="m289 125 58-55 62 67-44-29 3 13-23-21-19 22 2-12Z" />
      <path fill="#235395" d="m347 70 66 71 33 11 76 56 105-42 113 67v27H278l78-115-22-7 17-16-6-22Z" />
      <path fill="#173c77" d="m0 174 221 57 134-54 117 34 184-85 84 44v90H0Z" />
      <path fill="#102c5d" d="M0 256q197-85 397-12l197-42 146-74v132H0Z" />
      <path d="M347 70V31" stroke="white" strokeWidth="3" strokeLinecap="round" />
      <path d="M348 32q12-6 22-1t22 1l-7 10 7 9q-12 3-22-1t-22 1Z" fill="#ffc657" />
      <path d="M190 75q7-2 12 5 3-8 11-9m17 9q6-1 10 4 2-6 9-7" fill="none" stroke="#d5e9ff" strokeWidth="2" />
    </svg>
  );
}

function pct(h: HistoryItem): number | null {
  return h.total_marks ? Math.round(((h.score ?? 0) * 100) / h.total_marks) : null;
}

export default async function DashboardPage() {
  const [me, ov, history, notices] = await Promise.all([
    requireUser(),
    pageApi<Overview>("/me/overview"),
    pageApi<Page<HistoryItem>>("/me/history?page_size=5"),
    // Extra, not essential: the dashboard still opens without it.
    serverApi<Announcements>("/me/announcements").catch((): Announcements => ({ test_dates: [], news: [] })),
  ]);
  const firstName = me.full_name.split(" ")[0] ?? "";
  const cat = ov.category;
  const inProgress = history.items.find((h) => h.status === "in_progress" || h.essay_status === "in_progress");
  const daily = ov.goals.find((g) => g.key === "daily")!;
  const dailyPct = Math.min(100, Math.round((daily.current * 100) / daily.target));
  const earned = ov.achievements.filter((a) => a.earned).length;

  return (
    <>
      {/* Welcome banner */}
      <section className={cn(styles.welcome, "mb-5")}>
        <Summit />
        <div className="relative flex flex-col gap-5 px-5 py-6 sm:px-8 sm:py-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p lang="ur" dir="rtl" className="urdu text-left text-xl text-sky-100">
              السلام علیکم، خوش آمدید
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl xl:text-4xl">Welcome back, {firstName}</h1>
            <p className="mt-2 max-w-md text-blue-50">
              Your {cat.exam} preparation for <span className="font-bold text-white">{cat.name}</span>.{" "}
              {ov.streak.active_today ? "Great work today, keep going." : "Answer a few questions today to keep your streak."}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <StudyAI action="readiness" />
              <LinkButton href="/quizzes" variant="gold" size="sm">
                <Zap className="h-4 w-4" aria-hidden /> Quick quiz
              </LinkButton>
              <Link
                href="/mocks"
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/30 bg-white/15 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/25"
              >
                <Timer className="h-4 w-4" aria-hidden /> Full mock
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-white/25 bg-[#0b2452cc] p-4 lg:min-w-[250px]">
            <Ring value={dailyPct} size={84} stroke={9} trackClass="stroke-white/20" barClass="stroke-amber-300">
              <span className="tabular text-lg font-extrabold">{dailyPct}%</span>
            </Ring>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-100">Today&apos;s goal</p>
              <p className="tabular mt-0.5 text-2xl font-extrabold">
                {daily.current}
                <span className="text-base font-semibold text-blue-100"> / {daily.target}</span>
              </p>
              <p className="text-sm text-blue-50/90">
                questions answered ·{" "}
                <Link href="/account#preferences" className="font-semibold text-white underline underline-offset-2">
                  Change
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <DashboardNotice data={notices} now={new Date().getTime()} />

      <div className={cn("mb-5 grid gap-4", inProgress && "xl:grid-cols-2")}>
        {inProgress && (
          <div className="relative flex min-w-0 flex-col gap-4 overflow-hidden rounded-2xl border border-amber-100 bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <span className="absolute inset-y-0 left-0 w-1 bg-amber-500" aria-hidden />
            <div className="flex min-w-0 items-center gap-3">
              <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-2xl", HUES.orange.tile)}>
                <PlayCircle className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-amber-700">Continue studying</p>
                <p className="truncate font-bold text-forest-950">{shortTitle(inProgress.title, cat.name)}</p>
                <p className="text-xs text-muted">Started {formatDate(inProgress.started_at)}</p>
              </div>
            </div>
            <LinkButton
              href={resumeHref(inProgress)}
              variant="gold"
              className="shrink-0"
            >
              Resume <ArrowRight className="h-4 w-4" aria-hidden />
            </LinkButton>
          </div>
        )}

        {/* Past papers: highlighted on purpose */}
        <Link
          href="/past-papers"
          className="group relative flex min-w-0 flex-col gap-4 overflow-hidden rounded-2xl hero-navy p-5 text-white transition-transform hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between sm:px-7"
        >
          <span className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/15" aria-hidden />
          <div className="relative flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/30">
              <ScrollText className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-blue-50">
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden /> Timed practice
              </p>
              <p className="text-lg font-extrabold">Past papers · {cat.code}</p>
              <p className="text-sm text-blue-50">
                {ov.past_papers.available
                  ? `${ov.past_papers.solved} of ${ov.past_papers.available} solved`
                  : "Real papers, timed like the test. New papers are being added."}
              </p>
            </div>
          </div>
          <span className="relative inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-xl bg-white px-4 text-sm font-bold text-amber-700 sm:self-auto">
            {ov.past_papers.available > ov.past_papers.solved ? "Solve a paper" : "Open past papers"}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </Link>
      </div>

      {/* KPI row */}
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Kpi hue={HUES.blue} label="Overall progress" sub={`${ov.progress.seen} of ${ov.progress.bank.toLocaleString("en-US")} questions practised`}>
          <Ring value={ov.progress.percent} size={56} stroke={7} className="max-sm:hidden">
            <Target className="h-5 w-5 text-blue-600" aria-hidden />
          </Ring>
          <p className="tabular text-3xl font-extrabold text-forest-950">{ov.progress.percent > 0 && ov.progress.percent < 1 ? "<1" : Math.round(ov.progress.percent)}%</p>
        </Kpi>
        <Kpi hue={HUES.orange} label="Study streak" sub={`Best: ${ov.streak.best} day${ov.streak.best === 1 ? "" : "s"}`}>
          <span className={cn("hidden h-14 w-14 shrink-0 place-items-center rounded-2xl sm:grid", ov.streak.current ? HUES.orange.tile : "bg-sage-100 text-sage-500")}>
            <Flame className="h-7 w-7" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="tabular text-3xl font-extrabold text-forest-950">
              {ov.streak.current}
              <span className="ml-1 text-base font-semibold text-muted">day{ov.streak.current === 1 ? "" : "s"}</span>
            </p>
            <div className="mt-1 flex max-w-full gap-0.5" role="img" aria-label="Activity in the last 14 days">
              {ov.streak.last14.map((d) => (
                <span
                  key={d.date}
                  title={`${d.date}: ${d.count} questions`}
                  className={cn("h-2.5 w-2 rounded-sm", !d.active ? "bg-sage-200" : d.count >= daily.target ? "bg-amber-500" : "bg-amber-300")}
                />
              ))}
            </div>
          </div>
        </Kpi>
        <Kpi hue={HUES.emerald} label="Accuracy" sub={`${ov.progress.answered} answers · ${ov.completed.attempts} sessions done`}>
          <Ring value={ov.progress.accuracy} size={56} stroke={7} className="max-sm:hidden" barClass="stroke-emerald-500">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden />
          </Ring>
          <p className="tabular text-3xl font-extrabold text-forest-950">{Math.round(ov.progress.accuracy)}%</p>
        </Kpi>
        <Kpi
          hue={HUES.violet}
          label="Average score"
          sub={ov.scores.best !== null ? `Best: ${ov.scores.best}% · last ${ov.scores.recent.length} sessions` : "Finish a session to see scores"}
        >
          <p className="tabular text-3xl font-extrabold text-forest-950">{ov.scores.average !== null ? `${ov.scores.average}%` : "-"}</p>
          <div className="ml-auto hidden h-12 items-end gap-1 sm:flex" aria-hidden>
            {ov.scores.recent.map((s) => (
              <span key={s.id} className={cn("w-2 rounded-t-sm", scoreTone(s.percent).bar)} style={{ height: `${Math.max(8, s.percent)}%` }} />
            ))}
          </div>
        </Kpi>
      </div>

      <div className={styles.workspace}>
        <div className={styles.column}>
          <section className={styles.panel}>
            <h2>Recommended for you</h2>
            <p className="mt-1 text-sm text-muted">Based on your recent answers</p>
            {ov.recommendations.length === 0 ? (
              <p className="mt-5 text-sm text-muted">You are on track. Keep practising to get new suggestions.</p>
            ) : (
              <ul className={styles.recs}>
                {ov.recommendations.map((r) => {
                  const action = r.action;
                  const subject = action.type === "practice" && action.mode === "subject"
                    ? ov.subjects.find((s) => s.id === action.ref_id) : undefined;
                  const Icon = subject ? subjectIcon(subject.name) : REC_ICON[r.kind] ?? Sparkles;
                  return (
                    <li key={r.title} className={styles.suggestion} data-kind={r.kind}>
                      <span className={styles.symbol} aria-hidden><Icon size={26} strokeWidth={1.8} /></span>
                      <div className="min-h-[68px] pr-16">
                        <span className="text-[11px] font-extrabold tracking-widest text-[var(--ink)] uppercase">
                          {REC_LABEL[r.kind] ?? "Next step"}
                        </span>
                        <h3 className="mt-1">{subject && r.kind === "weak" ? subject.name : r.title}</h3>
                      </div>
                      <p className="mt-2 mb-2 text-sm leading-relaxed text-ink-soft">
                        {subject && r.kind === "weak" && action.type === "practice" ? (
                          <><b>{Math.round(subject.accuracy)}% accuracy</b> on {subject.answered} questions. Try {action.count} more and review each explanation.</>
                        ) : r.body}
                      </p>
                      <div className="mt-auto -mb-2">
                        {action.type === "practice" ? (
                          <StartButton endpoint="/practice" size="sm"
                            body={{ category: cat.code, mode: action.mode, ref_id: action.ref_id, count: action.count }}>
                            Start {action.count} questions <ArrowRight size={16} aria-hidden />
                          </StartButton>
                        ) : (
                          <Link href={action.href} className="inline-flex items-center gap-2 text-sm">
                            {REC_CTA[r.kind] ?? "Open"} <ArrowRight size={16} aria-hidden />
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className={styles.panel}>
            <div className="flex flex-wrap items-center justify-between gap-x-2">
              <h2>Subject performance</h2>
              <Link href="/practice" className={actionLink}>Practise <ArrowRight size={16} aria-hidden /></Link>
            </div>
            <p className="text-sm text-muted">Accuracy and question bank coverage</p>
            <ul className="mt-2 divide-y divide-line">
              {ov.subjects.map((s) => {
                const weak = ov.weak_subjects.some((w) => w.id === s.id);
                const tone = s.answered ? scoreTone(s.accuracy) : null;
                const Icon = subjectIcon(s.name);
                return (
                  <li key={s.id} className="flex items-center gap-4 py-5 last:pb-1">
                    <span className="hidden size-12 shrink-0 place-items-center rounded-2xl bg-forest-50 text-forest-800 sm:grid">
                      <Icon size={23} aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="font-bold tracking-tight">{s.name}</p>
                          {weak && <span className="rounded-md bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700">Needs work</span>}
                        </div>
                        <strong className={cn("tabular text-xl tracking-tight", tone?.text ?? "text-muted")}>
                          {s.answered ? Math.round(s.accuracy) + "%" : "New"}
                        </strong>
                      </div>
                      <div className={styles.meter} aria-hidden>
                        <div className={cn("h-full", tone?.bar)} style={{ width: (s.answered ? s.accuracy : 0) + "%" }} />
                      </div>
                      <p className="mt-2 text-xs text-muted">{s.seen.toLocaleString("en-US")} of {s.bank.toLocaleString("en-US")} questions covered</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className={styles.panel}>
            <div className="flex flex-wrap items-center justify-between gap-x-2">
              <h2>Recent activity</h2>
              {history.total > 0 && <Link href="/history" className={actionLink}>View all <ArrowRight size={16} aria-hidden /></Link>}
            </div>
            {history.items.length === 0 ? (
              <EmptyState icon={<History size={20} />} title="Take your first step"
                description={<><span lang="ur" dir="rtl" className="urdu block text-base text-forest-700">پہلا قدم اٹھائیں</span>Start a quick quiz or practise one subject.</>} />
            ) : (
              <ul className={styles.activity}>
                {history.items.map((h) => {
                  const { icon: Icon, hue } = MODE_ICON[h.mode] ?? { icon: FileText, hue: HUES.sky };
                  const p = pct(h);
                  const active = h.status === "in_progress" || h.essay_status === "in_progress";
                  const tone = p !== null ? scoreTone(p) : null;
                  return (
                    <li key={h.id}>
                      <Link href={active ? resumeHref(h) : `/results/${h.id}`}
                        className="group relative flex items-center gap-3 rounded-xl py-3.5 hover:bg-slate-50 sm:gap-4">
                        <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl outline-4 outline-white", hue.tile)}>
                          <Icon size={20} aria-hidden />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p title={h.title} className="text-sm leading-snug font-bold group-hover:text-forest-700 sm:text-base">{shortTitle(h.title, cat.name)}</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted">
                            <span className="hidden sm:inline">{MODE_LABEL[h.mode] ?? h.mode} · </span>
                            {formatDate(h.started_at)}
                          </p>
                        </div>
                        {active ? (
                          <span className="rounded-lg bg-forest-50 px-2.5 py-1.5 text-xs font-bold text-forest-800">Resume</span>
                        ) : p !== null && tone ? (
                          <span className={cn("tabular min-w-12 rounded-lg px-2 py-1.5 text-center text-sm font-extrabold", tone.soft, tone.text)}>{p}%</span>
                        ) : <span className="text-xs font-bold text-muted">Essays</span>}
                        <ChevronRight className="hidden text-sage-500 sm:block" size={16} aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
        <div className={styles.column}>
          <section className={cn(styles.panel, !ov.plan_today && styles.plan)}>
            {ov.plan_today ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h3>{ov.plan_today.finished ? "Plan finished" : `Today's plan · day ${ov.plan_today.day}/${ov.plan_today.days}`}</h3>
                  <strong className="tabular text-forest-700">{ov.plan_today.percent}%</strong>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-forest-50"><div className="h-full rounded-full bg-forest-900" style={{ width: ov.plan_today.percent + "%" }} /></div>
                {ov.plan_today.behind > 0 && <p className="mt-3 text-sm font-semibold text-amber-700">{ov.plan_today.behind} earlier tasks to catch up</p>}
                {ov.plan_today.finished ? (
                  <p className="mt-3 text-sm text-muted">Well done. Make a new plan to keep going.</p>
                ) : (
                  <div className="mt-4 space-y-2">
                    {ov.plan_today.tasks.map((t) => <TaskRow key={t.id} task={t} compact />)}
                  </div>
                )}
                <Link href="/study-plans" className={cn(actionLink, "mt-2")}>Open full plan <ArrowRight size={16} aria-hidden /></Link>
              </>
            ) : (
              <>
                <span className="mb-5 grid size-12 place-items-center rounded-2xl border border-white/25 bg-white/15 text-amber-200"><CalendarCheck size={26} aria-hidden /></span>
                <h3>Study plan</h3>
                <p className="mt-2 text-sm leading-relaxed text-blue-50">Focus on your weaker subjects with a 14-day, 30-day or custom plan for {cat.name}.</p>
                <LinkButton href="/study-plans" className="mt-5 h-11 rounded-xl bg-white text-forest-800 hover:bg-blue-50">
                  Make my plan <ArrowRight size={16} aria-hidden />
                </LinkButton>
              </>
            )}
          </section>

          <section className={styles.panel}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3>Upcoming goals</h3>
              <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-800">{ov.goals.filter(g => g.current >= g.target).length}/{ov.goals.length} done</span>
            </div>
            <ul className={cn(styles.goals, "mt-6")}>
              {ov.goals.map((g) => {
                const done = g.current >= g.target;
                return (
                  <li key={g.key}>
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-semibold text-ink-soft">{g.label}</span>
                      <strong className={cn("tabular flex items-center gap-1", done && "text-emerald-700")}>
                        {done && <CheckCircle2 size={16} aria-hidden />}{Math.min(g.current, g.target)}/{g.target}
                      </strong>
                    </div>
                    <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-sage-100">
                      <div className={cn("h-full rounded-full", done ? "bg-emerald-500" : "bg-forest-900")}
                        style={{ width: Math.min(100, g.current * 100 / g.target) + "%" }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <Link href="/account#preferences" className={cn(actionLink, "mt-4 -mb-2")}>Change daily goal <ArrowRight size={15} aria-hidden /></Link>
          </section>

          <section className={styles.panel}>
            <h3>Quick actions</h3>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {[
                { href: "/practice", label: "Practice", icon: Target, hue: HUES.emerald },
                { href: "/quizzes", label: "Quizzes", icon: Zap, hue: HUES.sky },
                { href: "/mocks", label: "Mock tests", icon: Timer, hue: HUES.violet },
                { href: "/mistakes", label: "Mistakes", count: ov.mistakes.total, icon: NotebookPen, hue: HUES.rose },
                { href: "/memorize", label: "Flashcards", count: ov.memorize.due, icon: Brain, hue: HUES.violet },
                { href: "/study-plans", label: "Study plan", icon: CalendarCheck, hue: HUES.blue },
              ].map((a) => (
                <Link key={a.href} href={a.href} className="group flex min-w-0 flex-col gap-2 rounded-2xl border border-line px-3 py-3 transition-colors hover:border-blue-300 hover:bg-forest-50">
                  <span className="flex items-center justify-between gap-1">
                    <a.icon size={21} className={a.hue.text} aria-hidden />
                    {a.count ? <span className="text-xs font-bold text-muted">{a.count}{a.href === "/memorize" && " due"}</span>
                      : <ArrowUpRight size={15} className="text-sage-500 group-hover:text-forest-700" aria-hidden />}
                  </span>
                  <span className="text-sm font-bold [overflow-wrap:anywhere]">{a.label}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className={styles.panel}>
            <div className="mb-4 flex flex-wrap items-center justify-between">
              <h3>Achievements</h3>
              <Link href="/account#achievements" className={actionLink}>
                {earned}/{ov.achievements.length} <ChevronRight size={16} aria-hidden />
              </Link>
            </div>
            <ul className={styles.medals}>
              {ov.achievements.map((a, i) => {
                const Icon = a.earned ? MEDALS[i % MEDALS.length] : Lock;
                return (
                  <li key={a.key} title={a.description} className={cn("text-xs leading-snug font-semibold", !a.earned && "text-muted")}>
                    <span className={styles.medal} data-earned={a.earned}><Icon size={a.earned ? 22 : 16} aria-hidden /></span>
                    <span className="sr-only">{a.earned ? "Earned" : "Locked"} · </span>{a.title}
                  </li>
                );
              })}
            </ul>
          </section>
          <div className={cn(styles.panel, "divide-y divide-line !py-1")}>
            <Link href="/learn" className="group flex items-center gap-3 py-4">
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", HUES.emerald.tile)}><BookOpen size={21} aria-hidden /></span>
              <div className="flex-1">
                <h3>Learn</h3>
                <p className="mt-1 text-sm text-muted">{ov.lessons_done ? `${ov.lessons_done} lesson${ov.lessons_done === 1 ? "" : "s"} completed` : "Tips and worked examples"}</p>
                <span className="text-sm font-bold text-emerald-700 group-hover:underline">Open lessons</span>
              </div>
              <ArrowRight size={17} aria-hidden />
            </Link>
            <Link href="/forum" className="flex items-center gap-3 py-4 hover:underline">
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", HUES.blue.tile)}><MessagesSquare size={21} aria-hidden /></span>
              <h3 className="flex-1">Discussion Forum</h3>
              <ArrowRight size={17} aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

function Kpi({ hue, label, sub, children }: { hue: Hue; label: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="relative min-w-0 overflow-hidden rounded-2xl border border-line bg-white p-3 shadow-card sm:p-5">
      <p className={cn("text-xs font-bold uppercase tracking-wide", hue.text)}>{label}</p>
      <div className="mt-2 flex min-h-12 items-center gap-2 sm:min-h-14 sm:gap-3">{children}</div>
      <p className="mt-2 text-xs text-muted">{sub}</p>
    </div>
  );
}
