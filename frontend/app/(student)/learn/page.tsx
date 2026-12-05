import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpen, CheckCircle2, Clock3, Lightbulb, PencilLine, Zap } from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { pageApi, requireUser } from "@/lib/api/server";
import type { LearnHome } from "@/lib/api/types";
import { hueAt } from "@/lib/palette";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Learn" };

export default async function LearnPage() {
  const me = await requireUser("/learn");
  if (!me.preferred_category) redirect("/onboarding");
  const data = await pageApi<LearnHome>("/learn", {}, "/learn");
  const pct = data.totals.lessons ? Math.round((data.totals.done / data.totals.lessons) * 100) : 0;
  const withLessons = data.subjects.filter((s) => s.total > 0);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl hero-surface px-6 py-8 text-white sm:px-10">
        <span className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-white/10" aria-hidden />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="flex items-center gap-2 text-sm font-semibold text-blue-50">
              <BookOpen className="h-4 w-4" aria-hidden /> Learn · {me.preferred_category_name ?? me.preferred_category}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Understand, then practise</h1>
            <p className="mt-2 text-blue-50">
              Short lessons with clear explanations, shortcut tricks and worked examples for every subject in your test.
            </p>
          </div>
          {data.totals.lessons > 0 && (
            <div className="w-full max-w-xs rounded-2xl bg-white/15 p-4 ring-1 ring-white/25">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-semibold">Your progress</span>
                <span className="tabular font-bold">
                  {data.totals.done}/{data.totals.lessons}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
              </div>
              {data.next ? (
                <Link
                  href={`/learn/${data.next.id}`}
                  className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 transition-colors hover:bg-emerald-50"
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
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-emerald-300 bg-white px-6 py-14 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
            <BookOpen className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 text-lg font-bold text-slate-900">Lessons are on the way</p>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Your teachers are adding lessons for {me.preferred_category_name ?? me.preferred_category}. Until then, practise by subject and read the explanation after each answer.
          </p>
          <LinkButton href="/practice" className="mt-5">
            Practise by subject
          </LinkButton>
        </div>
      ) : (
        <>
          {/* Legend: what the coloured cards mean */}
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
              <Lightbulb className="h-3.5 w-3.5" aria-hidden /> Tips
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-indigo-700">
              <Zap className="h-3.5 w-3.5" aria-hidden /> Shortcut tricks
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              <PencilLine className="h-3.5 w-3.5" aria-hidden /> Worked examples
            </span>
          </div>

          {withLessons.map((s, si) => {
            const hue = hueAt(si);
            const sp = Math.round((s.done / s.total) * 100);
            return (
              <section key={s.slug} aria-labelledby={`sub-${s.slug}`}>
                <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={cn("grid h-10 w-10 place-items-center rounded-xl text-white", hue.grad)}>
                      <BookOpen className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <h2 id={`sub-${s.slug}`} className="text-lg font-bold text-slate-900">
                        {s.name}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {s.done} of {s.total} learned
                      </p>
                    </div>
                  </div>
                  <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                    <div className={cn("h-full rounded-full", hue.bar)} style={{ width: `${sp}%` }} />
                  </div>
                </div>
                <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {s.lessons.map((l, i) => (
                    <li key={l.id}>
                      <Link
                        href={`/learn/${l.id}`}
                        className={cn(
                          "group flex h-full gap-4 rounded-2xl border bg-white p-4 transition-[border-color,transform] hover:-translate-y-0.5",
                          l.done ? "border-emerald-200" : "border-slate-200 hover:border-slate-300",
                        )}
                      >
                        <span
                          className={cn(
                            "tabular grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold",
                            l.done ? "bg-emerald-500 text-white" : cn(hue.soft, hue.text),
                          )}
                        >
                          {l.done ? <CheckCircle2 className="h-5 w-5" aria-label="Learned" /> : i + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold leading-snug text-slate-900 group-hover:text-blue-700">{l.title}</span>
                          {l.summary && <span className="mt-1 line-clamp-2 block text-sm text-slate-500">{l.summary}</span>}
                          <span className="mt-2 flex items-center gap-1 text-xs font-medium text-slate-400">
                            <Clock3 className="h-3.5 w-3.5" aria-hidden /> {l.minutes} min read
                          </span>
                        </span>
                      </Link>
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
