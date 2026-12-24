import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";

import { guidesFor } from "@/lib/category-guides";
import { cn } from "@/lib/utils";

import { categoryPath, examPath } from "./category-links";

export interface TopScorer {
  name: string;
  /** Category of the paper they scored on, e.g. HAT-I. */
  category?: string;
  percent: number;
}

// Frosted panel: see-through white, a bright top edge and a soft shadow. Only the big
// panels blur what is behind them; blurring every card would make phones stutter.
const GLASS =
  "relative rounded-[2rem] bg-linear-to-br from-white/[0.16] to-white/[0.05] ring-1 ring-inset ring-white/20 backdrop-blur-xl shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_30px_60px_-30px_rgb(0_0_0/0.8)]";

const EXAMS = [
  {
    exam: "HAT",
    title: "HAT Preparation",
    body: "For MS, MPhil and PhD admission. Pick your category for its syllabus, weightage and tips.",
    accent: "text-amber-300",
    hover: "hover:ring-amber-300/70",
    bars: ["bg-amber-300", "bg-orange-400", "bg-rose-400"],
  },
  {
    exam: "USAT",
    title: "USAT Preparation",
    body: "For BS admission. Pick the category that matches your FSc, ICS, ICom or FA subjects.",
    accent: "text-cyan-300",
    hover: "hover:ring-cyan-300/70",
    bars: ["bg-cyan-300", "bg-sky-400", "bg-indigo-400"],
  },
] as const;

/** The two tests with all their categories, and the top scorers, as glass over a colour-lit backdrop. */
export function PrepareSection({ scorers }: { scorers: TopScorer[] }) {
  return (
    <section id="categories" className="relative isolate scroll-mt-16 overflow-hidden bg-[#0b1a3a] py-16 text-white md:py-24">
      <Backdrop />
      <div className="container-page space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {EXAMS.map((e) => (
            <div key={e.exam} className={cn(GLASS, "flex flex-col p-4 sm:p-7")}>
              <h2 className="px-1 text-2xl font-extrabold text-white sm:text-3xl">{e.title}</h2>
              <p className="mt-2 px-1 text-blue-50/90">{e.body}</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {guidesFor(e.exam).map((g, i, all) => {
                  const sections = g.exam === "HAT" ? g.sections : g.sections.slice(2);
                  return (
                    <li key={g.slug} className={cn(all.length % 2 === 1 && i === all.length - 1 && "sm:col-span-2")}>
                      <Link
                        href={categoryPath(g)}
                        className={cn(
                          "group flex h-full flex-col rounded-2xl bg-white/10 p-4 ring-1 ring-inset ring-white/15 transition-[background-color,box-shadow] duration-200 hover:bg-white/[0.17]",
                          e.hover,
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className={cn("text-xl font-extrabold tracking-tight", e.accent)}>{g.code}</span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-white/70 transition-transform group-hover:translate-x-1" aria-hidden />
                        </span>{" "}
                        <span className="mb-3 font-semibold text-white">{g.name.replace(/^.*\((.*)\)$/, "$1")}</span>{" "}
                        {/* How the marks split, drawn to scale */}
                        <span className="mt-auto flex h-1.5 gap-1" aria-hidden>
                          {sections.map((s, n) => (
                            <span key={s.name} className={cn("rounded-full", e.bars[n])} style={{ flexGrow: s.mcqs }} />
                          ))}
                        </span>
                        <span className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-blue-50/90">
                          {sections.map((s) => (
                            <span key={s.name} className="tabular whitespace-nowrap">
                              {s.name.replace(/ Reasoning.*/, "")} <b className="text-white">{s.mcqs}</b>{" "}
                            </span>
                          ))}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-auto px-1 pt-4">
                <Link href={examPath(e.exam)} className={cn("inline-flex min-h-11 items-center gap-1.5 font-bold hover:underline", e.accent)}>
                  Read the full {e.exam} test guide <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </div>
          ))}
        </div>
        {scorers.length === 3 && <TopScorers scorers={scorers} />}
      </div>
    </section>
  );
}

/** Coloured light and a fine grid, both masked so they fade out before the section's edges. */
function Backdrop() {
  return (
    <div className="absolute inset-0 -z-10" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(38rem_30rem_at_12%_22%,rgb(245_158_11/0.38),transparent_70%),radial-gradient(42rem_34rem_at_88%_28%,rgb(6_182_212/0.42),transparent_70%),radial-gradient(46rem_32rem_at_50%_92%,rgb(79_70_229/0.7),transparent_70%)] mask-[linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.14)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.14)_1px,transparent_1px)] bg-size-[44px_44px] mask-[radial-gradient(ellipse_at_center,black_25%,transparent_72%)]" />
    </div>
  );
}

// Podium: first place in the middle and tallest on wide screens, plain 1-2-3 order on phones.
const PLACES = [
  { order: "sm:order-2", height: "sm:pt-9 sm:pb-9", medal: "from-amber-200 to-amber-500", score: "text-amber-300" },
  { order: "sm:order-1", height: "sm:pt-6 sm:pb-6", medal: "from-slate-100 to-slate-400", score: "text-white" },
  { order: "sm:order-3", height: "sm:py-4", medal: "from-orange-200 to-orange-500", score: "text-white" },
];

function TopScorers({ scorers }: { scorers: TopScorer[] }) {
  return (
    <div className={cn(GLASS, "grid gap-6 p-5 sm:p-7 lg:grid-cols-[0.8fr_1.6fr] lg:items-center")}>
      <div className="px-1">
        <h2 className="flex items-center gap-3 text-2xl font-extrabold text-white sm:text-3xl">
          <Trophy className="h-7 w-7 shrink-0 text-amber-300" aria-hidden /> Top 3 scorers
        </h2>
        <p className="mt-2 text-blue-50/90">Best first-try scores on full mock tests and past papers.</p>
      </div>
      <ol className="grid gap-3 sm:grid-cols-3 sm:items-end">
        {scorers.map((s, i) => {
          const p = PLACES[i];
          return (
            <li
              key={i}
              className={cn(
                "flex items-center gap-4 rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-inset ring-white/15 sm:flex-col sm:gap-2 sm:text-center",
                p.order,
                p.height,
              )}
            >
              <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-full bg-linear-to-br text-lg font-extrabold text-[#0b1a3a]", p.medal)}>
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 break-words font-bold text-white sm:w-full">
                {s.name}
                {s.category && <span className="block text-sm font-semibold text-blue-50/90">{s.category}</span>}
              </span>
              <span className={cn("tabular text-2xl font-extrabold sm:text-3xl", p.score)}>{s.percent}%</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
