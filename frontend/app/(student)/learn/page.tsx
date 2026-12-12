import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock3,
  Cpu,
  Crown,
  Dna,
  Eye,
  FlaskConical,
  Globe2,
  Landmark,
  Languages,
  ListChecks,
  Lock,
  Sigma,
  Target,
} from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { pageApi, requireUser } from "@/lib/api/server";
import type { LearnHome, LessonCard } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Learn" };

const STEPS = [
  { icon: ListChecks, title: "Read one topic at a time", text: "Each topic starts with the main idea, then a definition, explanation and formula." },
  { icon: Eye, title: "Try the example yourself", text: "Work it out first, then open the solution to check. Tips and memory tricks follow." },
  { icon: Target, title: "Mark it learned and practise", text: "Finish with 10 MCQs on the subject so the lesson sticks." },
];

/**
 * Cover colours for the books of one test, in order. Each is a clearly different
 * colour family so two subjects never look like the same book.
 */
const BOOKS = [
  { cover: "bg-linear-to-br from-blue-600 to-blue-900", soft: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-600" },
  { cover: "bg-linear-to-br from-rose-600 to-rose-900", soft: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-600" },
  { cover: "bg-linear-to-br from-emerald-600 to-emerald-900", soft: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-600" },
  { cover: "bg-linear-to-br from-orange-500 to-orange-800", soft: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500" },
  { cover: "bg-linear-to-br from-purple-600 to-purple-900", soft: "bg-purple-50", text: "text-purple-700", dot: "bg-purple-600" },
  { cover: "bg-linear-to-br from-cyan-600 to-cyan-900", soft: "bg-cyan-50", text: "text-cyan-700", dot: "bg-cyan-600" },
  { cover: "bg-linear-to-br from-stone-600 to-stone-900", soft: "bg-stone-100", text: "text-stone-700", dot: "bg-stone-600" },
  { cover: "bg-linear-to-br from-fuchsia-600 to-fuchsia-900", soft: "bg-fuchsia-50", text: "text-fuchsia-700", dot: "bg-fuchsia-600" },
] as const;
type Book = (typeof BOOKS)[number];
const bookAt = (i: number): Book => BOOKS[i % BOOKS.length];

/** A small picture for each subject's cover, matched on its slug. */
function SubjectIcon({ slug, className }: { slug: string; className?: string }) {
  const s = slug.toLowerCase();
  if (/english|verbal|language|urdu/.test(s)) return <Languages className={className} aria-hidden />;
  if (/quant|math|numer|arith/.test(s)) return <Sigma className={className} aria-hidden />;
  if (/analy|logic|reason|iq/.test(s)) return <Brain className={className} aria-hidden />;
  if (/phys/.test(s)) return <Atom className={className} aria-hidden />;
  if (/chem/.test(s)) return <FlaskConical className={className} aria-hidden />;
  if (/bio|medic/.test(s)) return <Dna className={className} aria-hidden />;
  if (/comput|cs|it\b/.test(s)) return <Cpu className={className} aria-hidden />;
  if (/econ|business|commerce|account|manage/.test(s)) return <Landmark className={className} aria-hidden />;
  if (/general|gk|current|islam|pak/.test(s)) return <Globe2 className={className} aria-hidden />;
  return <BookOpen className={className} aria-hidden />;
}

function BookCover({
  name,
  slug,
  volume,
  total,
  done,
  minutes,
  book,
}: {
  name: string;
  slug: string;
  volume: number;
  total: number;
  done: number;
  minutes: number;
  book: Book;
}) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="relative mx-auto w-full max-w-[17rem] self-start lg:sticky lg:top-24 lg:mx-0">
      {/* Page edges peeking out behind the cover */}
      <span className="absolute inset-y-2 -right-1.5 left-3 rounded-r-lg bg-white shadow-sm ring-1 ring-slate-200" aria-hidden />
      <span className="absolute inset-y-1 -right-0.5 left-2 rounded-r-lg bg-slate-50 ring-1 ring-slate-200" aria-hidden />
      <div
        className={cn(
          "relative flex aspect-[3/4] flex-col overflow-hidden rounded-l-md rounded-r-xl text-white shadow-[0_18px_40px_-20px_rgb(15_23_42/0.7)]",
          book.cover,
        )}
      >
        {/* Spine */}
        <span className="absolute inset-y-0 left-0 w-4 bg-black/25" aria-hidden />
        <span className="absolute inset-y-0 left-4 w-px bg-white/25" aria-hidden />
        {/* Soft light on the cloth */}
        <span className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10" aria-hidden />
        {/* Embossed frame */}
        <div className="relative m-3 ml-7 flex flex-1 flex-col rounded-lg border border-white/30 p-4">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-white/70">HATroom · Book {volume}</p>
          <span className="mt-4 grid h-12 w-12 place-items-center rounded-full bg-white/15 ring-1 ring-white/30">
            <SubjectIcon slug={slug} className="h-6 w-6" />
          </span>
          <p className="mt-3 text-2xl font-extrabold leading-tight tracking-tight">{name}</p>
          <span className="mt-2 h-0.5 w-10 rounded-full bg-white/60" aria-hidden />
          <p className="mt-2 text-sm text-white/80">
            {total} {total === 1 ? "lesson" : "lessons"} · {minutes} min
          </p>
          <div className="mt-auto">
            <div className="flex items-baseline justify-between text-xs font-semibold text-white/85">
              <span>{done === total ? "Finished" : "Progress"}</span>
              <span className="tabular">
                {done}/{total}
              </span>
            </div>
            <div
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/25"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${name} lessons learned`}
            >
              <div className="h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChapterRow({ l, n, book }: { l: LessonCard; n: number; book: Book }) {
  const topics = l.topics ?? [];
  return (
    <Link
      href={`/learn/${l.id}`}
      className="group flex items-start gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-600 sm:px-4"
    >
      <span
        className={cn(
          "tabular grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold",
          l.done ? "bg-emerald-500 text-white" : l.locked ? "bg-amber-100 text-amber-700" : cn(book.soft, book.text),
        )}
      >
        {l.done ? <CheckCircle2 className="h-5 w-5" aria-label="Learned" /> : l.locked ? <Lock className="h-4 w-4" aria-label="Premium" /> : n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-400">Chapter {n}</p>
        <div className="flex items-baseline gap-2">
          <h3 className="min-w-0 font-bold leading-snug text-forest-950 group-hover:text-forest-700">{l.title}</h3>
          <span className="hidden min-w-6 flex-1 translate-y-[-0.2em] border-b-2 border-dotted border-slate-200 sm:block" aria-hidden />
          <span className="tabular hidden shrink-0 items-center gap-1 text-xs font-semibold text-slate-400 sm:flex">
            <Clock3 className="h-3.5 w-3.5" aria-hidden /> {l.minutes} min
          </span>
        </div>
        {topics.length > 0 && <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">{topics.join(" · ")}</p>}
        <p className="mt-1.5 flex items-center gap-3 text-xs font-semibold">
          <span className="flex items-center gap-1 text-slate-400 sm:hidden">
            <Clock3 className="h-3.5 w-3.5" aria-hidden /> {l.minutes} min
          </span>
          {l.locked ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">
              <Crown className="h-3.5 w-3.5" aria-hidden /> Premium
            </span>
          ) : (
            <span className={cn("inline-flex items-center gap-1", l.done ? "text-emerald-700" : "text-forest-700")}>
              {l.done ? "Read again" : "Start reading"}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}

export default async function LearnPage() {
  // Both at once: each is a round trip to the API.
  const [me, data] = await Promise.all([requireUser("/learn"), pageApi<LearnHome>("/learn", {}, "/learn")]);
  if (!me.preferred_category) redirect("/onboarding");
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
                const book = bookAt(si);
                return (
                  <a
                    key={s.slug}
                    href={`#sub-${s.slug}`}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:border-forest-100 hover:text-forest-700"
                  >
                    <span className={cn("h-2 w-2 rounded-full", book.dot)} aria-hidden />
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
            const book = bookAt(si);
            const minutes = s.lessons.reduce((m, l) => m + l.minutes, 0);
            const next = s.lessons.find((l) => !l.done && !l.locked);
            return (
              <section
                key={s.slug}
                id={`sub-${s.slug}`}
                aria-label={s.name}
                className="scroll-mt-24 grid gap-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgb(15_23_42/0.04)] sm:p-7 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10"
              >
                <BookCover name={s.name} slug={s.slug} volume={si + 1} total={s.total} done={s.done} minutes={minutes} book={book} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 px-3 pb-3 sm:px-4">
                    <div>
                      <h2 className="text-xl font-extrabold tracking-tight text-forest-950">Contents</h2>
                      <p className="text-sm text-slate-500">
                        {s.done} of {s.total} {s.total === 1 ? "chapter" : "chapters"} learned
                      </p>
                    </div>
                    {next && (
                      <Link href={`/learn/${next.id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-forest-50 px-3 py-1.5 text-sm font-semibold text-forest-700 hover:bg-forest-100">
                        {s.done ? "Continue" : "Open the book"} <ArrowRight className="h-4 w-4" aria-hidden />
                      </Link>
                    )}
                  </div>
                  <ol className="mt-2 divide-y divide-dashed divide-slate-200">
                    {s.lessons.map((l, i) => (
                      <li key={l.id}>
                        <ChapterRow l={l} n={i + 1} book={book} />
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
