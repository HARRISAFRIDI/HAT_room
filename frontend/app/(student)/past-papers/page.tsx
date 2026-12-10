import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Award, CalendarDays, CheckCircle2, Clock3, ListChecks, ScrollText, Star, Target, TrendingUp } from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { Ring } from "@/components/ui/ring";
import { StartButton } from "@/features/prepare/start-button";
import { FreePlanNote } from "@/features/premium/premium-prompt";
import { pageApi, requireUser } from "@/lib/api/server";
import type { PastPapers } from "@/lib/api/types";
import { scoreTone } from "@/lib/palette";
import { cn, formatClock, formatDay } from "@/lib/utils";

export const metadata: Metadata = { title: "Past Papers" };

export default async function PastPapersPage() {
  const me = await requireUser("/past-papers");
  if (!me.preferred_category) redirect("/onboarding");
  const data = await pageApi<PastPapers>("/past-papers", {}, "/past-papers");
  const best = data.papers.reduce<number | null>((m, p) => (p.best === null ? m : Math.max(m ?? 0, p.best)), null);
  const pct = data.totals.papers ? Math.round((data.totals.solved / data.totals.papers) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Hero: highlighted on purpose */}
      <section className="relative overflow-hidden rounded-2xl hero-surface px-6 py-8 text-white sm:px-10">
        <span className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/15" aria-hidden />
        <span className="pointer-events-none absolute -bottom-20 right-32 h-44 w-44 rounded-full bg-white/10" aria-hidden />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wide ring-1 ring-white/30">
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden /> Most important practice
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Practice Past Papers</h1>
            <p className="mt-2 text-base text-blue-50 sm:text-lg">
              Real {data.category.name} papers, timed exactly like the test. Nothing prepares you better for exam day.
            </p>
          </div>
          {data.totals.papers > 0 && (
            <div className="flex items-center gap-4 rounded-2xl bg-white/15 p-4 ring-1 ring-white/25">
              <Ring value={pct} size={72} stroke={8} trackClass="stroke-white/25" barClass="stroke-white">
                <span className="tabular text-lg font-bold">{pct}%</span>
              </Ring>
              <div className="text-sm">
                <p className="tabular text-2xl font-bold">
                  {data.totals.solved}/{data.totals.papers}
                </p>
                <p className="text-blue-50">papers solved</p>
                {best !== null && <p className="mt-1 font-semibold">Best score {best}%</p>}
              </div>
            </div>
          )}
        </div>
      </section>

      {data.access && (
        <FreePlanNote left={data.access.left} free={data.access.free} what={{ one: "past paper", many: "past papers" }} />
      )}

      {/* Why */}
      <section className="grid gap-3 sm:grid-cols-3" aria-label="Why past papers">
        {[
          { icon: Target, title: "Know the real pattern", body: "See exactly how questions are asked and which topics repeat." },
          { icon: Clock3, title: "Beat the clock", body: "Solve under the real time limit so speed becomes natural." },
          { icon: TrendingUp, title: "Find your gaps", body: "Wrong answers go to your Mistake Notebook to revise later." },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-amber-600 ring-1 ring-amber-200">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="font-semibold text-slate-900">{title}</p>
              <p className="text-sm text-slate-600">{body}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Papers */}
      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Papers for {data.category.name}</h2>
            <p className="text-sm text-slate-500">Only papers for your category are shown. Answers appear after you submit.</p>
          </div>
          <Link href="/account#track" className="text-sm font-semibold text-blue-700 hover:underline">
            Change test
          </Link>
        </div>

        {data.papers.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-amber-300 bg-white px-6 py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-600">
              <ScrollText className="h-7 w-7" aria-hidden />
            </span>
            <p className="mt-4 text-lg font-bold text-slate-900">Past papers for {data.category.name} are coming soon</p>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              We are adding real papers for your category. Meanwhile, a full mock test follows the same pattern and timing.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <LinkButton href="/mocks">Take a full mock</LinkButton>
              <LinkButton href="/practice" variant="secondary">
                Practise by subject
              </LinkButton>
            </div>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.papers.map((p, i) => {
              const tone = p.best !== null ? scoreTone(p.best) : null;
              return (
                <li key={p.id} className="relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
                  <span className="absolute inset-x-0 top-0 h-1 bg-amber-500" aria-hidden />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-600 text-white">
                        {p.year ? <span className="tabular text-sm font-extrabold">{String(p.year).slice(2)}&apos;</span> : <ScrollText className="h-5 w-5" aria-hidden />}
                      </span>
                      {p.best !== null ? (
                        <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold", tone!.soft, tone!.text)}>
                          <Award className="h-3.5 w-3.5" aria-hidden /> Best {p.best}%
                        </span>
                      ) : i === 0 ? (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">Start here</span>
                      ) : null}
                    </div>
                    <h3 className="mt-4 text-lg font-bold leading-snug text-slate-900">{p.title}</h3>
                    {p.description && <p className="mt-1 text-sm text-slate-500">{p.description}</p>}
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <ListChecks className="h-4 w-4 text-slate-400" aria-hidden /> {p.question_count} MCQs
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock3 className="h-4 w-4 text-slate-400" aria-hidden /> {p.duration_min} min
                      </span>
                      {(p.held_on || p.year) && (
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="h-4 w-4 text-slate-400" aria-hidden />
                          {p.held_on ? formatDay(p.held_on) : p.year}
                          {p.held_time ? ` · ${formatClock(p.held_time)}` : ""}
                        </span>
                      )}
                    </div>
                    {p.attempts > 0 && (
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" aria-hidden /> Solved {p.attempts} time{p.attempts === 1 ? "" : "s"}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                      <StartButton
                        endpoint={`/past-papers/${p.id}/start`}
                        body={{}}
                        variant={p.in_progress ? "primary" : "gold"}
                        confirmText={p.in_progress ? undefined : `Start "${p.title}"? The ${p.duration_min}-minute timer starts now.`}
                      >
                        {p.in_progress ? "Resume paper" : p.attempts ? "Solve again" : "Start paper"}
                      </StartButton>
                      {p.last_attempt && (
                        <LinkButton href={`/results/${p.last_attempt}`} variant="secondary">
                          Last result
                        </LinkButton>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
