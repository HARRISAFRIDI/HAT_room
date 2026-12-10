import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpen, CheckCircle2, Clock3, Crown, Eye, ListChecks, Lock, Target } from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { pageApi, requireUser } from "@/lib/api/server";
import type { LearnHome, LessonCard } from "@/lib/api/types";
import { hueAt, type Hue } from "@/lib/palette";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Learn" };

const STEPS = [
  { icon: ListChecks, title: "Read one topic at a time", text: "Each topic starts with the main idea, then a definition, explanation and formula." },
  { icon: Eye, title: "Try the example yourself", text: "Work it out first, then open the solution to check. Tips and memory tricks follow." },
  { icon: Target, title: "Mark it learned and practise", text: "Finish with 10 MCQs on the subject so the lesson sticks." },
];

function LessonTile({ l, n, hue }: { l: LessonCard; n: number; hue: Hue }) {
  const topics = l.topics ?? [];
  const shown = topics.slice(0, 3);
  return (
    <Link
      href={`/learn/${l.id}`}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition-[border-color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-600",
        l.done
          ? "border-emerald-200"
          : l.locked
            ? "border-amber-200 bg-amber-50/30 hover:border-amber-300"
            : "border-slate-200 hover:border-forest-100 hover:shadow-[0_10px_30px_-18px_rgb(30_95_214/0.5)]",
      )}
    >
      <span className={cn("h-1 w-full", l.done ? "bg-emerald-500" : l.locked ? "bg-amber-300" : hue.bar)} aria-hidden />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "tabular grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold",
              l.done ? "bg-emerald-500 text-white" : l.locked ? "bg-amber-100 text-amber-700" : cn(hue.soft, hue.text),
            )}
          >
            {l.done ? <CheckCircle2 className="h-5 w-5" aria-label="Learned" /> : l.locked ? <Lock className="h-4 w-4" aria-label="Premium" /> : n}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold leading-snug text-forest-950 group-hover:text-forest-700">{l.title}</h3>
            {l.summary && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{l.summary}</p>}
          </div>
        </div>

        {shown.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-dashed border-slate-200 pt-3 text-sm text-slate-700">
            {shown.map((t) => (
              <li key={t} className="flex gap-2">
                <span className={cn("mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full", hue.dot)} aria-hidden />
                <span className="line-clamp-1">{t}</span>
              </li>
            ))}
            {topics.length > shown.length && <li className="pl-3.5 text-xs font-medium text-slate-400">+{topics.length - shown.length} more</li>}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs font-semibold">
          <span className="flex items-center gap-1 text-slate-400">
            <Clock3 className="h-3.5 w-3.5" aria-hidden /> {l.minutes} min
            {topics.length > 0 && <span className="ml-1.5">· {topics.length === 1 ? "1 topic" : `${topics.length} topics`}</span>}
          </span>
          {l.locked ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">
              <Crown className="h-3.5 w-3.5" aria-hidden /> Premium
            </span>
          ) : (
            <span className={cn("inline-flex items-center gap-1", l.done ? "text-emerald-700" : "text-forest-700")}>
              {l.done ? "Read again" : "Start"} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default async function LearnPage() {
  const me = await requireUser("/learn");
  if (!me.preferred_category) redirect("/onboarding");
  const data = await pageApi<LearnHome>("/learn", {}, "/learn");
  const pct = data.totals.lessons ? Math.round((data.totals.done / data.totals.lessons) * 100) : 0;
  const withLessons = data.subjects.filter((s) => s.total > 0);
  const track = me.preferred_category_name ?? me.preferred_category;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl hero-surface px-6 py-8 text-white sm:px-10">
        <span className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-white/10" aria-hidden />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-sm font-semibold text-blue-50">
              <BookOpen className="h-4 w-4" aria-hidden /> Learn for {track}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Understand it first, then practise</h1>
            <p className="mt-2 text-blue-50">
              Short lessons built from the topics in your mock tests. Every topic is explained step by step, with examples, formulas and memory tricks.
            </p>
            <p lang="ur" dir="rtl" className="urdu mt-2 w-fit text-lg text-blue-50">
              پہلے سمجھیں، پھر مشق کریں۔
            </p>
          </div>
          {data.totals.lessons > 0 && (
            <div className="w-full max-w-xs rounded-2xl bg-white/15 p-4 ring-1 ring-white/25">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-semibold">Your progress</span>
                <span className="tabular font-bold">
                  {data.totals.done} of {data.totals.lessons} lessons
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Lessons learned">
                <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
              </div>
              {data.next ? (
                <Link
                  href={`/learn/${data.next.id}`}
                  className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-forest-900 transition-colors hover:bg-forest-50"
                >
                  <span className="truncate">
                    {data.totals.done ? "Continue" : "Start"}: {data.next.title}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
                </Link>
              ) : (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold">
                  <CheckCircle2 className="h-4 w-4" aria-hidden /> All lessons learned
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {withLessons.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-forest-100 bg-white px-6 py-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-forest-50 text-forest-700">
            <BookOpen className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 text-lg font-bold text-slate-900">No lessons for {track} yet</p>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Lessons for your test are being added. Until then, practise by subject and read the explanation after each answer.
          </p>
          <LinkButton href="/practice" className="mt-5">
            Practise by subject
          </LinkButton>
        </div>
      ) : (
        <>
          {data.premium === false && (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2.5 text-sm text-amber-950">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
                  <Crown className="h-4 w-4" aria-hidden />
                </span>
                <span>
                  <b>Free plan:</b> the first {data.free_lessons_per_subject ?? 2} lessons of every subject are open. Lessons marked Premium open with Premium.
                </span>
              </p>
              <Link href="/premium" className="inline-flex shrink-0 items-center justify-center rounded-lg bg-amber-400 px-3.5 py-2 text-sm font-bold text-forest-950 hover:bg-amber-500">
                Get Premium
              </Link>
            </div>
          )}

          {/* How a lesson works: three steps, in order. */}
          <section aria-labelledby="how" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 id="how" className="text-base font-bold text-forest-950">
              How each lesson works
            </h2>
            <ol className="mt-4 grid gap-4 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-3">
                  <span className="tabular grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest-50 text-sm font-bold text-forest-700">{i + 1}</span>
                  <div>
                    <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <s.icon className="h-4 w-4 text-forest-700" aria-hidden /> {s.title}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-500">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Jump to a subject */}
          {withLessons.length > 1 && (
            <nav aria-label="Subjects" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {withLessons.map((s, si) => {
                const hue = hueAt(si);
                return (
                  <a
                    key={s.slug}
                    href={`#sub-${s.slug}`}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:border-forest-100 hover:text-forest-700"
                  >
                    <span className={cn("h-2 w-2 rounded-full", hue.dot)} aria-hidden />
                    {s.name}
                    <span className="tabular text-xs font-medium text-slate-400">
                      {s.done}/{s.total}
                    </span>
                  </a>
                );
              })}
            </nav>
          )}

          {withLessons.map((s, si) => {
            const hue = hueAt(si);
            const sp = Math.round((s.done / s.total) * 100);
            return (
              <section key={s.slug} aria-labelledby={`sub-${s.slug}`} className="scroll-mt-24">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={cn("grid h-11 w-11 place-items-center rounded-xl text-white", hue.grad)}>
                      <BookOpen className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <h2 id={`sub-${s.slug}`} className="scroll-mt-24 text-xl font-extrabold tracking-tight text-forest-950">
                        {s.name}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {s.done} of {s.total} {s.total === 1 ? "lesson" : "lessons"} learned
                      </p>
                    </div>
                  </div>
                  <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                    <div className={cn("h-full rounded-full", hue.bar)} style={{ width: `${sp}%` }} />
                  </div>
                </div>
                <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {s.lessons.map((l, i) => (
                    <li key={l.id}>
                      <LessonTile l={l} n={i + 1} hue={hue} />
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
