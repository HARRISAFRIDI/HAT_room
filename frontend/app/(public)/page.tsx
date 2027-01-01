import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Brain,
  CalendarCheck,
  CheckCircle2,
  CircleSlash,
  Flag,
  GraduationCap,
  NotebookPen,
  ScrollText,
  Star,
  Target,
  Timer,
  XCircle,
} from "lucide-react";

import heroImage from "@/assets/scholarship-hero.jpg";
import { LinkButton } from "@/components/ui/button";
import { serverApi } from "@/lib/api/server";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";

import { PrepareSection, type TopScorer } from "./prepare-section";

// Static page, rebuilt in the background every 15 minutes for the top scorers.
export const revalidate = 900;

/** Who we are and what the site is, for Google's knowledge panel and sitelinks. */
const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.png`,
    email: SUPPORT_EMAIL,
    description: "Free HAT and USAT test preparation in Pakistan: past papers, full mock tests and worked solutions.",
    areaServed: "PK",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: ["HATroom HAT USAT", "hatrooom.com"],
    url: SITE_URL,
  },
];

// A real sequence, so numbering is meaningful here.
const steps = [
  { title: "Choose your test", body: "Pick HAT or USAT, then your category. You only see the sections and subjects in your exam." },
  { title: "Practise or sit a mock", body: "Drill one subject, solve a past paper, or sit a full mock with the real timer." },
  { title: "Learn from every answer", body: "See your score by section, the correct answer and a worked solution for each question." },
];


function ContactLinks({ className }: { className: string }) {
  const button = "grid size-12 place-items-center rounded-full text-white shadow-lg ring-2 ring-white/90 transition-transform motion-safe:hover:scale-105 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-amber-400";
  return (
    <nav aria-label="Contact HATroom" className={`gap-3 ${className}`}>
      <a href="https://wa.me/923315459913" target="_blank" rel="noopener noreferrer"
        aria-label="Chat with HATroom on WhatsApp at 03315459913" title="WhatsApp · 03315459913"
        className={`${button} bg-[#128c50]`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="currentColor">
          <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"
            d="M21.7 11.8a9.7 9.7 0 0 1-14.4 8.5L2 21.8l1.5-5.2a9.7 9.7 0 1 1 18.2-4.8Z" />
          <path d="M8.1 6.7c.3-.3.6-.3 1-.3h.5c.3 0 .5.1.6.5l1 2.4c.1.3.1.5-.1.8l-.9 1.1c-.2.2-.2.4 0 .7a8 8 0 0 0 3.7 3.1c.3.1.5.1.7-.2l1-1.3c.2-.3.5-.3.8-.2l2.2 1.1c.3.1.4.3.4.6 0 .9-.5 1.9-1.4 2.3-1.1.6-2.2.4-3.7-.2a13.4 13.4 0 0 1-6.6-6.2c-.8-1.6-.4-3.2.8-4.2Z" transform="translate(-.6 .1)" />
        </svg>
      </a>
      <a href="https://www.facebook.com/profile.php?id=61597319225784" target="_blank" rel="noopener noreferrer"
        aria-label="Visit HATroom on Facebook" title="Facebook"
        className={`${button} bg-[#0866ff]`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7" fill="currentColor">
          <path d="M14.4 23V13.1h3.4l.5-3.9h-3.9V6.7c0-1.1.3-1.9 2-1.9h2.1V1.3A25 25 0 0 0 15.4 1c-3.2 0-5.4 2-5.4 5.6v2.6H6.5v3.9H10V23z" />
        </svg>
      </a>
    </nav>
  );
}

export default async function LandingPage() {
  // Extra, not essential: if the API is down the page simply shows without it.
  const scorers = await serverApi<TopScorer[]>("/top-scorers", { revalidate: 900 }).catch(() => []);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <ContactLinks className="fixed bottom-20 left-5 z-30 hidden flex-col min-[1320px]:flex" />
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
          className="absolute inset-0 -z-10 bg-[#0b1a3a]/88 md:bg-transparent md:bg-linear-to-r md:from-[#0b1a3a] md:via-[#0b1a3a]/90 md:to-[#0b1a3a]/30"
          aria-hidden
        />
        <span className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-linear-to-t from-[#0b1a3a] to-transparent" aria-hidden />

        <div className="container-page grid gap-10 py-14 sm:py-20 md:grid-cols-[1.15fr_0.85fr] md:items-center lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[#0b1a3a]/80 px-3 py-1.5 text-sm font-semibold text-amber-200 ring-1 ring-inset ring-amber-300/50">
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
            <ContactLinks className="mt-6 flex min-[1320px]:hidden" />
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

      <PrepareSection scorers={scorers} />

      {/* Features: a bento of what students actually use, each with a glimpse of the real screen */}
      <section id="features" className="scroll-mt-20 bg-white py-16 md:py-24">
        <div className="container-page">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold text-[#0b1a3a] sm:text-4xl">Everything you need to prepare, in one place</h2>
            <p className="mt-3 text-lg text-ink-soft">
              Built around the real HAT and USAT papers: 11 categories, each with its own sections and subjects.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-6">
            {/* The one bold card: full mocks */}
            <article className="relative overflow-hidden rounded-3xl hero-navy p-6 text-white sm:p-8 md:col-span-4">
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
                  <Link href="/mock-tests" className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-bold text-amber-300 hover:underline">
                    See how mock tests work <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
                <MockPreview />
              </div>
            </article>

            {/* Past papers */}
            <FeatureCard
              className="md:col-span-2"
              tone="amber"
              icon={ScrollText}
              title="Real past papers"
              link={{ href: "/past-papers", label: "About past papers" }}
              body="Solve papers from earlier tests with the same timing. Their questions stay fresh until you sit them."
              badge="Most important"
              preview={
                <ul className="space-y-2 text-sm">
                  {[
                    ["HAT-ENGINEERING (MS), 2024", "Solved", "bg-emerald-100 text-emerald-800"],
                    ["HAT-MEDICAL (MS), 2024", "New", "bg-amber-100 text-amber-800"],
                    ["USAT-E, 2024", "New", "bg-amber-100 text-amber-800"],
                  ].map(([t, st, c]) => (
                    <li key={t} className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2 shadow-sm ring-1 ring-amber-100">
                      <span className="flex items-center gap-2 font-semibold text-[#0b1a3a]">
                        <ScrollText className="h-4 w-4 text-amber-600" aria-hidden /> {t}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${c}`}>{st}</span>
                    </li>
                  ))}
                </ul>
              }
            />

            {/* Learn */}
            <FeatureCard
              className="md:col-span-2"
              tone="teal"
              icon={BookOpenCheck}
              title="Short lessons with tricks"
              link={{ href: "/learn", label: "Preview the lessons" }}
              body="Quick reads on each topic: the rule, a worked example and the shortcut that saves time in the test."
              preview={
                <div className="rounded-xl bg-white p-3 text-sm shadow-sm ring-1 ring-teal-100">
                  <p className="font-bold text-[#0b1a3a]">Percentages made easy</p>
                  <p className="mt-2 rounded-lg border-l-4 border-teal-500 bg-teal-50 px-2.5 py-1.5 text-ink-soft">
                    <b className="text-teal-800">Trick:</b> 20% of 150 is 150 ÷ 5 = 30
                  </p>
                </div>
              }
            />

            {/* Practice */}
            <FeatureCard
              className="md:col-span-2"
              tone="blue"
              icon={Target}
              title="Practice by section or subject"
              link={{ href: "/practice", label: "Try practice questions" }}
              body="Drill only Quantitative, or only Physics. Check each answer as you go, or switch on the timer."
              preview={
                <ul className="space-y-2.5 rounded-xl bg-white p-3 text-xs shadow-sm ring-1 ring-forest-100">
                  {[
                    ["English", 92],
                    ["Quantitative", 74],
                    ["Physics", 58],
                  ].map(([name, v]) => (
                    <li key={name}>
                      <span className="flex justify-between font-semibold text-[#0b1a3a]">
                        {name} <span className="tabular text-ink-soft">{v}% correct</span>
                      </span>
                      <span className="mt-1 block h-2 overflow-hidden rounded-full bg-forest-50">
                        <span className="block h-full rounded-full bg-forest-900" style={{ width: `${v}%` }} />
                      </span>
                    </li>
                  ))}
                </ul>
              }
            />

            {/* Memorize */}
            <FeatureCard
              className="md:col-span-2"
              tone="indigo"
              icon={Brain}
              title="Flashcards that come back on time"
              body="Vocabulary and formulas return just before you would forget them, so they stick by test day."
              preview={
                <div className="relative mx-auto h-[5.5rem] max-w-[17rem]">
                  <span className="absolute inset-x-6 top-4 h-[4.5rem] rounded-xl bg-indigo-200/70" aria-hidden />
                  <span className="absolute inset-x-3 top-2 h-[4.5rem] rounded-xl bg-indigo-100" aria-hidden />
                  <div className="absolute inset-x-0 top-0 rounded-xl bg-white p-3 text-center shadow-md ring-1 ring-indigo-100">
                    <p className="text-base font-extrabold tracking-wide text-[#0b1a3a]">CANDID</p>
                    <p className="text-sm text-indigo-800">frank and honest</p>
                  </div>
                </div>
              }
            />

            {/* Mistakes */}
            <FeatureCard
              className="md:col-span-2"
              tone="rose"
              icon={NotebookPen}
              title="A notebook of your mistakes"
              body="Every question you got wrong, skipped or flagged is saved with its solution, so revision starts where you are weakest."
              preview={
                <div className="rounded-xl bg-white p-3 text-sm shadow-sm ring-1 ring-rose-100">
                  <div className="flex flex-wrap gap-1.5 text-xs font-bold">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-rose-800">
                      <XCircle className="h-3.5 w-3.5" aria-hidden /> 12 wrong
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">
                      <CircleSlash className="h-3.5 w-3.5" aria-hidden /> 4 skipped
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">
                      <Flag className="h-3.5 w-3.5" aria-hidden /> 3 flagged
                    </span>
                  </div>
                  <p className="mt-2 truncate text-ink-soft">A train covers 120 km in 2 hours…</p>
                </div>
              }
            />

            {/* Study plan: wide, preview beside the text on large screens */}
            <article className="overflow-hidden rounded-3xl border border-sky-200 bg-white shadow-card md:col-span-4">
              <div className="grid h-full lg:grid-cols-[1fr_1.1fr]">
                <div className="p-6 sm:p-8">
                  <FeatureIcon icon={CalendarCheck} className="bg-sky-100 text-sky-800" />
                  <h3 className="mt-4 text-xl font-bold text-[#0b1a3a]">A study plan up to your test date</h3>
                  <p className="mt-2 max-w-md leading-relaxed text-ink-soft">
                    Tell us your test date and how long you can study each day. You get a day-by-day plan, plus USAT essay
                    practice you can type or write on paper.
                  </p>
                </div>
                <div className="flex items-center bg-linear-to-br from-sky-50 to-sky-100/60 p-6 sm:p-8" aria-hidden>
                  <ol className="grid w-full grid-cols-7 gap-1.5 text-center text-xs sm:gap-2">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
                      <li
                        key={d}
                        className={
                          i < 3
                            ? "rounded-xl bg-sky-700 px-0.5 py-3 font-bold text-white"
                            : i === 3
                              ? "rounded-xl bg-white px-0.5 py-3 font-bold text-sky-900 ring-2 ring-sky-600"
                              : "rounded-xl bg-white/70 px-0.5 py-3 font-semibold text-ink-soft"
                        }
                      >
                        {d}
                        <span className="mt-1.5 block">{i < 3 ? <CheckCircle2 className="mx-auto h-4 w-4" /> : i === 3 ? "Now" : "30m"}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}

const TONES = {
  amber: { panel: "from-amber-100 via-amber-50 to-white", icon: "bg-amber-100 text-amber-800", border: "border-amber-200" },
  teal: { panel: "from-teal-100 via-teal-50 to-white", icon: "bg-teal-100 text-teal-800", border: "border-teal-100" },
  blue: { panel: "from-forest-100 via-forest-50 to-white", icon: "bg-forest-100 text-forest-900", border: "border-forest-100" },
  indigo: { panel: "from-indigo-100 via-indigo-50 to-white", icon: "bg-indigo-100 text-indigo-800", border: "border-indigo-100" },
  rose: { panel: "from-rose-100 via-rose-50 to-white", icon: "bg-rose-100 text-rose-800", border: "border-rose-100" },
} as const;

/** Feature card: a glimpse of the real screen on top, then what it does. The card is not clickable, so no hover lift; some have a link. */
function FeatureCard({
  tone,
  icon,
  title,
  body,
  preview,
  badge,
  link,
  className = "",
}: {
  tone: keyof typeof TONES;
  icon: typeof Target;
  title: string;
  body: string;
  preview: React.ReactNode;
  badge?: string;
  link?: { href: string; label: string };
  className?: string;
}) {
  const t = TONES[tone];
  return (
    <article className={`flex flex-col overflow-hidden rounded-3xl border bg-white shadow-card ${t.border} ${className}`}>
      <div className={`relative flex min-h-40 items-center bg-linear-to-b px-5 py-6 ${t.panel}`} aria-hidden>
        <div className="w-full">{preview}</div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3">
          <FeatureIcon icon={icon} className={t.icon} />
          <h3 className="text-lg font-bold leading-snug text-[#0b1a3a]">{title}</h3>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{body}</p>
        {badge && (
          <p className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-[#0b1a3a]">
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden /> {badge}
          </p>
        )}
        {link && (
          <Link href={link.href} className="mt-auto inline-flex min-h-11 w-fit items-center gap-1.5 pt-3 text-sm font-bold text-forest-700 hover:underline">
            {link.label} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </div>
    </article>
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
