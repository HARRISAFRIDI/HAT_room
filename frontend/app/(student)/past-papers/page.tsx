import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Award, CalendarDays, CheckCircle2, Clock3, ListChecks, ScrollText, Snowflake, Star, Target, TrendingUp } from "lucide-react";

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

      {/* Papers: frosted glass cards on a glowing stage */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#14125a] via-[#2a2391] to-[#4c34c4] px-4 py-7 sm:px-7 sm:py-9">
        <GlassStage />
        <div className="relative mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white">Papers for {data.category.name}</h2>
            <p className="mt-0.5 text-sm text-indigo-100/90">Only papers for your category are shown. Answers appear after you submit.</p>
          </div>
          <Link
            href="/account#track"
            className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur-md hover:bg-white/20"
          >
            Change test
          </Link>
        </div>

        {data.papers.length === 0 ? (
          <div className="relative flex flex-col items-center rounded-3xl border border-white/30 bg-white/10 px-6 py-14 text-center text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] backdrop-blur-xl">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/30">
              <ScrollText className="h-7 w-7" aria-hidden />
            </span>
            <p className="mt-4 text-lg font-bold">Past papers for {data.category.name} are coming soon</p>
            <p className="mt-1 max-w-md text-sm text-indigo-100">
              We are adding real papers for your category. Meanwhile, a full mock test follows the same pattern and timing.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <LinkButton href="/mocks" variant="gold">
                Take a full mock
              </LinkButton>
              <LinkButton href="/practice" variant="secondary">
                Practise by subject
              </LinkButton>
            </div>
          </div>
        ) : (
          <ul className="relative grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {data.papers.map((p, i) => {
              const tone = p.best !== null ? scoreTone(p.best) : null;
              return (
                <li
                  key={p.id}
                  className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/35 bg-white/[0.12] text-white shadow-[0_24px_50px_-24px_rgb(8_6_40/0.9),inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(255_255_255/0.12)] backdrop-blur-xl transition-transform duration-300 motion-safe:hover:-translate-y-1.5"
                >
                  {/* Light on the glass: a soft top sheen and a rainbow edge */}
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/25 to-transparent" aria-hidden />
                  <span
                    className="pointer-events-none absolute -left-10 top-6 h-40 w-24 rotate-12 rounded-full bg-linear-to-b from-cyan-300/30 via-fuchsia-300/25 to-amber-200/20 blur-2xl"
                    aria-hidden
                  />
                  <span className="pointer-events-none absolute -bottom-12 -right-10 h-40 w-40 rounded-full bg-sky-300/20 blur-3xl" aria-hidden />
                  <div className="relative flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-amber-300 to-amber-500 text-forest-950 shadow-[0_8px_20px_-8px_rgb(251_191_36/0.9),inset_0_1px_0_rgb(255_255_255/0.6)]">
                        {p.year ? <span className="tabular text-sm font-extrabold">{String(p.year).slice(2)}&apos;</span> : <ScrollText className="h-5 w-5" aria-hidden />}
                      </span>
                      {p.best !== null ? (
                        <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold", tone!.soft, tone!.text)}>
                          <Award className="h-3.5 w-3.5" aria-hidden /> Best {p.best}%
                        </span>
                      ) : i === 0 ? (
                        <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold text-amber-200 ring-1 ring-white/30">Start here</span>
                      ) : null}
                    </div>
                    <h3 className="mt-5 text-lg font-extrabold leading-snug text-white [text-shadow:0_1px_12px_rgb(10_8_60/0.45)]">{p.title}</h3>
                    {p.description && <p className="mt-1.5 text-sm leading-relaxed text-indigo-50/85">{p.description}</p>}
                    <div className="mt-4 flex flex-wrap gap-2 text-sm">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/20">
                        <ListChecks className="h-4 w-4 text-amber-200" aria-hidden /> {p.question_count} MCQs
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/20">
                        <Clock3 className="h-4 w-4 text-amber-200" aria-hidden /> {p.duration_min} min
                      </span>
                      {(p.held_on || p.year) && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/20">
                          <CalendarDays className="h-4 w-4 text-amber-200" aria-hidden />
                          {p.held_on ? formatDay(p.held_on) : p.year}
                          {p.held_time ? ` · ${formatClock(p.held_time)}` : ""}
                        </span>
                      )}
                    </div>
                    {p.attempts > 0 && (
                      <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
                        <CheckCircle2 className="h-4 w-4" aria-hidden /> Solved {p.attempts} time{p.attempts === 1 ? "" : "s"}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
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

/** The glowing backdrop behind the glass cards: soft lights, bokeh and ice crystals. */
function GlassStage() {
  const flakes = [
    "left-[3%] top-[8%] h-24 w-24 opacity-40",
    "right-[6%] top-[4%] h-28 w-28 opacity-35",
    "left-[38%] -top-6 h-16 w-16 opacity-30",
    "right-[2%] bottom-[10%] h-32 w-32 opacity-30",
    "left-[1%] bottom-[6%] h-20 w-20 opacity-35",
    "left-[55%] bottom-[2%] h-14 w-14 opacity-25",
  ];
  const dots = [
    "left-[12%] top-[30%] h-1.5 w-1.5",
    "left-[28%] top-[12%] h-1 w-1",
    "left-[47%] top-[22%] h-2 w-2",
    "left-[66%] top-[9%] h-1 w-1",
    "left-[84%] top-[26%] h-1.5 w-1.5",
    "left-[20%] bottom-[14%] h-1 w-1",
    "left-[73%] bottom-[18%] h-2 w-2",
    "left-[90%] bottom-[40%] h-1 w-1",
  ];
  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
      <span className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-sky-400/40 blur-3xl" />
      <span className="absolute -right-20 top-1/3 h-96 w-96 rounded-full bg-fuchsia-500/30 blur-3xl" />
      <span className="absolute -bottom-32 left-1/4 h-80 w-80 rounded-full bg-indigo-400/40 blur-3xl" />
      {flakes.map((c) => (
        <Snowflake key={c} className={cn("absolute text-sky-100 drop-shadow-[0_0_12px_rgb(186_230_253/0.9)]", c)} strokeWidth={1.25} />
      ))}
      {dots.map((c) => (
        <span key={c} className={cn("absolute rounded-full bg-white shadow-[0_0_10px_3px_rgb(255_255_255/0.6)]", c)} />
      ))}
    </div>
  );
}
