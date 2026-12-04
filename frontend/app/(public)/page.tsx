import Image from "next/image";
import Link from "next/link";
import { BookOpenCheck, Brain, CalendarCheck, CheckCircle2, GraduationCap, NotebookPen, ScrollText, Target, Timer } from "lucide-react";

import heroImage from "@/assets/scholarship-hero.jpg";
import { LinkButton } from "@/components/ui/button";

export const dynamic = "force-static";

// A real sequence, so numbering is meaningful here.
const steps = [
  { title: "Choose your test", body: "Pick HAT or USAT, then your category. You only see the sections and subjects in your exam." },
  { title: "Practise or sit a mock", body: "Drill one subject, solve a past paper, or sit a full mock with the real timer." },
  { title: "Learn from every answer", body: "See your score by section, the correct answer and a worked solution for each question." },
];


export default function LandingPage() {
  return (
    <>
      {/* Hero: scholarship poster as the background, with the full poster beside the text */}
      <section className="relative isolate overflow-hidden bg-[#0b1a3a] text-white">
        <Image
          src={heroImage}
          alt=""
          aria-hidden
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="-z-20 scale-105 object-cover object-[70%_center] opacity-90 blur-[3px]"
        />
        {/* Shade: dark on the left for the text, open on the right to show the Parliament */}
        <span
          className="absolute inset-0 -z-10 bg-linear-to-r from-[#0b1a3a] via-[#0b1a3a]/90 to-[#0b1a3a]/30"
          aria-hidden
        />
        <span className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-linear-to-t from-[#0b1a3a] to-transparent" aria-hidden />

        <div className="container-page grid gap-10 py-14 sm:py-20 md:grid-cols-[1.15fr_0.85fr] md:items-center lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-200 ring-1 ring-inset ring-amber-300/40">
              <GraduationCap className="h-4 w-4" aria-hidden /> Hungary &amp; Pakistan scholarships
            </p>
            <p lang="ur" dir="rtl" className="urdu mt-4 text-left text-2xl text-blue-100 sm:text-3xl">
              آپ کا اگلا قدم یہیں سے شروع ہوتا ہے
            </p>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] text-white sm:text-5xl lg:text-6xl">
              Pass HAT &amp; USAT.{" "}
              <span className="bg-linear-to-r from-amber-200 via-amber-300 to-amber-500 bg-clip-text text-transparent">
                Win your scholarship.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-blue-50/90">
              HATroom gives Pakistani students full-length mocks with the official weightage, past papers, subject
              practice and a worked solution for every question. It is free.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="/register" size="lg" variant="gold">
                Start preparing free
              </LinkButton>
              <Link
                href="/login"
                className="inline-flex h-12 items-center rounded-lg border border-white/30 bg-white/10 px-6 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Log in
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-50/90">
              {["11 test categories", "Real past papers", "Works on any phone"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>

          {/* The full poster, so its message reads clearly */}
          <div className="relative mx-auto w-full max-w-sm md:max-w-none">
            <span className="absolute -inset-4 -z-10 rounded-[2rem] bg-amber-400/20 blur-2xl" aria-hidden />
            <Image
              src={heroImage}
              alt="Hungary and Pakistan scholarships: pass HAT and USAT. Prepare with HATroom."
              placeholder="blur"
              sizes="(max-width: 768px) 90vw, 420px"
              className="w-full rounded-2xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-white/20"
            />
          </div>
        </div>
      </section>

      {/* How it works: a real sequence, so it is numbered */}
      <section id="how" className="container-page scroll-mt-20 py-16 md:py-24">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold text-[#0b1a3a] sm:text-4xl">Three steps to your first mock</h2>
          <p className="mt-3 text-lg text-ink-soft">No setup. Pick your test once and everything follows it.</p>
        </div>
        <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          <span className="absolute left-6 right-6 top-6 hidden h-px bg-linear-to-r from-forest-900 via-forest-600/40 to-amber-400 md:block" aria-hidden />
          {steps.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="tabular relative grid h-12 w-12 place-items-center rounded-full bg-[#0b1a3a] text-lg font-extrabold text-amber-300 ring-4 ring-paper">
                {i + 1}
              </span>
              <h3 className="mt-5 text-xl font-bold text-[#0b1a3a]">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features: a bento of what students actually use, each with a glimpse of the real screen */}
      <section id="features" className="scroll-mt-20 bg-white py-16 md:py-24">
        <div className="container-page">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold text-[#0b1a3a] sm:text-4xl">Everything you need to prepare, in one place</h2>
            <p className="mt-3 text-lg text-ink-soft">
              Built around the real HAT and USAT papers: 11 categories, each with its own sections and subjects.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-6 md:grid-rows-[auto_auto_auto]">
            {/* The one bold card: full mocks */}
            <article className="relative overflow-hidden rounded-3xl hero-navy p-6 text-white sm:p-8 md:col-span-4 md:row-span-2">
              <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-center">
                <div>
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                    <Timer className="h-6 w-6 text-amber-300" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-2xl font-extrabold text-white sm:text-3xl">Full mock tests, timed like the real day</h3>
                  <p className="mt-3 leading-relaxed text-blue-50/85">
                    Every mock follows your category&apos;s official section split. 120 minutes for HAT, 100 minutes plus 40 for
                    essays in USAT. Answers save as you go, even if your connection drops.
                  </p>
                  <ul className="mt-5 space-y-2 text-sm text-blue-50/90">
                    {["Official weightage per section", "Flag questions to review later", "Score, accuracy and weak areas after you submit"].map((t) => (
                      <li key={t} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" aria-hidden /> {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <MockPreview />
              </div>
            </article>

            {/* Past papers */}
            <article className="relative overflow-hidden rounded-3xl border border-amber-200 bg-linear-to-br from-amber-50 to-white p-6 md:col-span-2">
              <span className="absolute right-5 top-5 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-[#0b1a3a]">Most important</span>
              <FeatureIcon icon={ScrollText} className="bg-amber-400/20 text-amber-700" />
              <h3 className="mt-4 text-lg font-bold text-[#0b1a3a]">Real past papers</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">Solve papers from earlier tests under the same timing. Questions stay fresh until you sit them.</p>
              <ul className="mt-4 space-y-1.5 text-sm" aria-hidden>
                {[["HAT-I · August 2024", "Solved"], ["HAT-I · March 2024", "New"]].map(([t, s]) => (
                  <li key={t} className="flex items-center justify-between rounded-xl bg-white px-3 py-2 ring-1 ring-amber-100">
                    <span className="font-semibold text-[#0b1a3a]">{t}</span>
                    <span className={s === "Solved" ? "text-xs font-bold text-emerald-700" : "text-xs font-bold text-amber-700"}>{s}</span>
                  </li>
                ))}
              </ul>
            </article>

            {/* Learn */}
            <article className="rounded-3xl border border-line bg-paper p-6 md:col-span-2">
              <FeatureIcon icon={BookOpenCheck} className="bg-teal-500/15 text-teal-700" />
              <h3 className="mt-4 text-lg font-bold text-[#0b1a3a]">Short lessons with tricks</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">Quick reads on each topic: the rule, a worked example and the shortcut examiners expect.</p>
              <p className="mt-4 rounded-xl border-l-4 border-teal-500 bg-white px-3 py-2 text-sm text-ink-soft" aria-hidden>
                <b className="text-teal-700">Tip:</b> 20% of 150 is 150 ÷ 5 = 30.
              </p>
            </article>

            {/* Practice */}
            <article className="rounded-3xl border border-line bg-paper p-6 md:col-span-2">
              <FeatureIcon icon={Target} className="bg-forest-900/10 text-forest-900" />
              <h3 className="mt-4 text-lg font-bold text-[#0b1a3a]">Practice by section or subject</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">Drill just Quantitative, or just Physics. Check each answer as you go, or time yourself.</p>
              <div className="mt-4 flex gap-1.5" aria-hidden>
                {[92, 74, 58].map((w, i) => (
                  <span key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-sage-200">
                    <span className="block h-full rounded-full bg-forest-900" style={{ width: `${w}%` }} />
                  </span>
                ))}
              </div>
            </article>

            {/* Memorize */}
            <article className="rounded-3xl border border-line bg-paper p-6 md:col-span-2">
              <FeatureIcon icon={Brain} className="bg-indigo-500/15 text-indigo-700" />
              <h3 className="mt-4 text-lg font-bold text-[#0b1a3a]">Flashcards that come back on time</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">Vocabulary and formulas return just before you would forget them.</p>
              <div className="relative mt-4 h-14" aria-hidden>
                <span className="absolute inset-x-3 top-2 h-12 rounded-xl bg-indigo-100" />
                <span className="absolute inset-x-0 top-0 flex h-12 items-center justify-between rounded-xl bg-white px-3 text-sm font-semibold text-[#0b1a3a] ring-1 ring-indigo-200">
                  CANDID <span className="text-xs font-medium text-indigo-700">frank, honest</span>
                </span>
              </div>
            </article>

            {/* Mistakes */}
            <article className="rounded-3xl border border-line bg-paper p-6 md:col-span-2">
              <FeatureIcon icon={NotebookPen} className="bg-rose-500/12 text-rose-700" />
              <h3 className="mt-4 text-lg font-bold text-[#0b1a3a]">A notebook of your mistakes</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                Every question you got wrong, skipped or flagged is saved with its solution, so revision starts where you are weakest.
              </p>
              <div className="mt-4 flex gap-1.5 text-xs font-bold" aria-hidden>
                <span className="rounded-full bg-rose-100 px-2.5 py-1 text-rose-700">12 wrong</span>
                <span className="rounded-full bg-slate-200 px-2.5 py-1 text-slate-700">4 skipped</span>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800">3 flagged</span>
              </div>
            </article>

            {/* Plans + essays */}
            <article className="rounded-3xl border border-sky-200 bg-linear-to-r from-sky-50 to-white p-6 md:col-span-6">
              <div className="flex items-start gap-4">
                <FeatureIcon icon={CalendarCheck} className="bg-sky-500/15 text-sky-700" />
                <div>
                  <h3 className="text-lg font-bold text-[#0b1a3a]">A study plan up to your test date</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                    Tell us your test date and daily time. You get a day-by-day plan, plus USAT essay practice you can type or write on paper.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

function FeatureIcon({ icon: Icon, className }: { icon: typeof Target; className: string }) {
  return (
    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${className}`}>
      <Icon className="h-5 w-5" aria-hidden />
    </span>
  );
}

/** A still of the exam screen (markup only, no image download). */
function MockPreview() {
  return (
    <div className="rounded-2xl bg-white p-4 text-ink shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6)] sm:p-5" aria-hidden>
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div>
          <p className="text-xs font-semibold text-muted">USAT-E full mock</p>
          <p className="text-sm font-bold text-[#0b1a3a]">Question 18 of 75</p>
        </div>
        <span className="tabular rounded-lg bg-[#0b1a3a] px-2.5 py-1 text-sm font-bold text-amber-300">72:14</span>
      </div>
      <p className="mt-4 text-[15px] font-medium leading-relaxed">If 3x + 7 = 25, what is the value of 2x − 1?</p>
      <div className="mt-3 space-y-2">
        {["9", "11", "13", "15"].map((o, i) => (
          <div
            key={o}
            className={
              i === 1
                ? "flex items-center gap-3 rounded-xl border-2 border-forest-900 bg-forest-50 px-3 py-2"
                : "flex items-center gap-3 rounded-xl border border-line px-3 py-2"
            }
          >
            <span
              className={
                i === 1
                  ? "grid h-6 w-6 place-items-center rounded-full bg-forest-900 text-xs font-bold text-white"
                  : "grid h-6 w-6 place-items-center rounded-full border border-line-strong text-xs font-bold text-muted"
              }
            >
              {"ABCD"[i]}
            </span>
            <span className="text-sm">{o}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-10 gap-1">
        {Array.from({ length: 30 }).map((_, i) => (
          <span
            key={i}
            className={
              i < 17 ? "h-4 rounded-sm bg-forest-900" : i === 17 ? "h-4 rounded-sm ring-2 ring-forest-900" : i === 21 ? "h-4 rounded-sm bg-amber-400" : "h-4 rounded-sm bg-sage-100"
            }
          />
        ))}
      </div>
    </div>
  );
}
