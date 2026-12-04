import Image from "next/image";
import Link from "next/link";
import { BarChart3, BookOpenCheck, CheckCircle2, Clock3, GraduationCap, PenLine, Target } from "lucide-react";

import heroImage from "@/assets/scholarship-hero.jpg";
import { LinkButton } from "@/components/ui/button";
import { HAT, USAT } from "@/lib/exam-data";

export const dynamic = "force-static";

// A real sequence, so numbering is meaningful here.
const steps = [
  { title: "Choose your test", body: "Pick HAT or USAT, then your category. You only see what is in your exam." },
  { title: "Practise or take a mock", body: "Practise one subject or section, or sit a full mock with the real timer." },
  { title: "Check your result", body: "See your score by section and subject, with the correct answer and solution for every question." },
];

const features = [
  { icon: Target, title: "Official weightage", body: "Every full mock follows the section and subject split of your category." },
  { icon: Clock3, title: "Real exam timing", body: "120 minutes for HAT. 100 minutes plus 40 for essays in USAT." },
  { icon: PenLine, title: "USAT essays", body: "Type your essays here, or write them on paper and give yourself a score." },
  { icon: BarChart3, title: "Clear results", body: "Score, accuracy and weak areas after every attempt." },
  { icon: BookOpenCheck, title: "Worked solutions", body: "Learn from an explanation for each question once you submit." },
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
              className="w-full rounded-2xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-white/20 md:rotate-2 md:transition-transform md:duration-300 md:hover:rotate-0"
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="container-page scroll-mt-20 py-14 md:py-20">
        <h2 className="text-3xl font-extrabold">How it works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-forest-900 pt-4">
              <span className="tabular text-sm font-bold text-forest-700">Step {i + 1}</span>
              <h3 className="mt-1 text-lg font-bold">{s.title}</h3>
              <p className="mt-1.5 leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* HAT */}
      <section id="hat" className="scroll-mt-20 border-y border-line bg-surface py-14 md:py-20">
        <div className="container-page">
          <h2 className="text-3xl font-extrabold">{HAT.name}</h2>
          <p className="mt-2 max-w-2xl text-ink-soft">{HAT.summary}</p>
          <div className="mt-8 overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-paper text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Disciplines</th>
                  <th className="px-4 py-3 text-center font-semibold">English</th>
                  <th className="px-4 py-3 text-center font-semibold">Analytical</th>
                  <th className="px-4 py-3 text-center font-semibold">Quantitative</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {HAT.categories.map((c) => (
                  <tr key={c.code}>
                    <td className="px-4 py-3 font-bold text-forest-900">{c.code}</td>
                    <td className="px-4 py-3 text-ink-soft">{c.disciplines}</td>
                    {c.split.map((n, i) => (
                      <td key={i} className="tabular px-4 py-3 text-center font-semibold">{n}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* USAT */}
      <section id="usat" className="container-page scroll-mt-20 py-14 md:py-20">
        <h2 className="text-3xl font-extrabold">{USAT.name}</h2>
        <p className="mt-2 max-w-2xl text-ink-soft">{USAT.summary}</p>
        <div className="mt-8 overflow-hidden rounded-lg border border-line bg-surface">
          <ul className="divide-y divide-line">
            {USAT.categories.map((c) => (
              <li key={c.code} className="flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-6">
                <span className="w-24 shrink-0 font-bold text-forest-900">{c.code}</span>
                <span className="flex-1 text-sm text-ink-soft">{c.subjects}</span>
                <span className="text-sm text-muted">Verbal 20, Quantitative 25, 2 essays</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 border-t border-line bg-surface py-14 md:py-20">
        <div className="container-page">
          <h2 className="text-3xl font-extrabold">What you get</h2>
          <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" aria-hidden />
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="border-y border-gold-200 bg-gold-100">
        <div className="container-page flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between">
          <div>
            <p lang="ur" dir="rtl" className="urdu text-left text-2xl text-forest-950 sm:text-3xl">
              محنت کا پھل میٹھا ہوتا ہے
            </p>
            <p className="mt-1 text-ink-soft">Hard work pays off. Start with one mock today.</p>
          </div>
          <LinkButton href="/register" size="lg">
            Create free account
          </LinkButton>
        </div>
      </section>
    </>
  );
}
