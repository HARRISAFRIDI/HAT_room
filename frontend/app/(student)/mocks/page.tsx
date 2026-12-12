import type { Metadata } from "next";
import { CheckCircle2, Clock3, FileText, ListChecks, PenLine, ShieldCheck, Timer } from "lucide-react";

import { StartButton } from "@/features/prepare/start-button";
import { getTrack } from "@/lib/api/track";
import type { CategoryOverview } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Mock Tests" };

const GLASS =
  "relative overflow-hidden rounded-3xl border border-white/35 bg-white/[0.12] text-white shadow-[0_24px_50px_-24px_rgb(3_10_30/0.9),inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(255_255_255/0.12)] backdrop-blur-xl";
const CHIP = "inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-sm ring-1 ring-white/20";

export default async function MocksPage() {
  const { ov } = await getTrack("/mocks");
  const c = ov.category;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl hero-surface px-6 py-8 text-white sm:px-10">
        <span className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/15" aria-hidden />
        <span className="pointer-events-none absolute -bottom-20 right-32 h-44 w-44 rounded-full bg-white/10" aria-hidden />
        <div className="relative max-w-2xl">
          <p className="text-sm font-semibold text-blue-50">
            {ov.exam.code} · {c.name}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Mock Tests</h1>
          <p className="mt-2 text-base text-blue-50 sm:text-lg">
            Full-length papers with the official {c.name} sections, number of questions and timing. Sit one like the real exam day.
          </p>
        </div>
      </section>

      {/* Mocks: glass cards on a midnight-to-teal stage */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#061a3a] via-[#0b3a6b] to-[#0e7490] px-4 py-7 sm:px-7 sm:py-9">
        <ClockStage />

        <div className="relative grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <FullMock ov={ov} />
          <div className="space-y-5">
            {ov.essays && <EssayCard ov={ov} />}
            <ExamRules minutes={c.mcq_duration_min} />
          </div>
        </div>

        {ov.mocks.length > 0 && (
          <div className="relative mt-8">
            <h2 className="text-xl font-extrabold tracking-tight text-white">Fixed mock papers</h2>
            <p className="mt-0.5 text-sm text-cyan-50/85">Set papers with the same questions every time, so you can compare your scores.</p>
            <ul className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {ov.mocks.map((m) => (
                <li key={m.id} className={cn(GLASS, "flex flex-col p-6 transition-transform duration-300 motion-safe:hover:-translate-y-1.5")}>
                  <Sheen />
                  <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-linear-to-br from-cyan-300 to-teal-500 text-[#04263f] shadow-[0_8px_20px_-8px_rgb(34_211_238/0.9),inset_0_1px_0_rgb(255_255_255/0.6)]">
                    <FileText className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="relative mt-5 text-lg font-extrabold leading-snug text-white">{m.title}</h3>
                  {m.description && <p className="relative mt-1.5 text-sm leading-relaxed text-cyan-50/85">{m.description}</p>}
                  <div className="relative mt-4 flex flex-wrap gap-2">
                    <span className={CHIP}>
                      <ListChecks className="h-4 w-4 text-cyan-200" aria-hidden /> {m.question_count} MCQs
                    </span>
                    <span className={CHIP}>
                      <Clock3 className="h-4 w-4 text-cyan-200" aria-hidden /> {m.duration_min} min
                    </span>
                  </div>
                  <div className="relative mt-auto pt-6">
                    <StartButton
                      endpoint="/attempts"
                      body={{ category: c.code, mock_test_id: m.id }}
                      variant="gold"
                      confirmText={`Start "${m.title}"? The timer starts immediately.`}
                    >
                      Start paper
                    </StartButton>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

function FullMock({ ov }: { ov: CategoryOverview }) {
  const c = ov.category;
  const ready = ov.total_available >= ov.total_mcqs;
  return (
    <div className={cn(GLASS, "flex flex-col p-6 sm:p-8")}>
      <Sheen />
      <Timer className="pointer-events-none absolute -bottom-8 -right-6 h-48 w-48 text-white/[0.07]" aria-hidden />
      <div className="relative flex items-start justify-between gap-3">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-linear-to-br from-amber-300 to-amber-500 text-forest-950 shadow-[0_8px_20px_-8px_rgb(251_191_36/0.9),inset_0_1px_0_rgb(255_255_255/0.6)]">
          <Timer className="h-7 w-7" aria-hidden />
        </span>
        <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-bold text-amber-200 ring-1 ring-white/30">Full mock test</span>
      </div>
      <h2 className="relative mt-5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Real exam conditions</h2>
      <p className="relative mt-2 max-w-xl text-sm leading-relaxed text-cyan-50/90 sm:text-base">
        {ov.total_mcqs} MCQs in {c.mcq_duration_min} minutes with the official {c.name} weightage
        {ov.essays ? `, then two essays in ${ov.essays.duration_min} minutes` : ""}. A new paper every time, drawn from the whole question bank.
      </p>

      {ov.sections.length > 0 && (
        <ul className="relative mt-5 grid gap-2 sm:grid-cols-2" aria-label="Sections">
          {ov.sections.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-3.5 py-2.5 ring-1 ring-white/15">
              <span className="truncate text-sm font-semibold">{s.name}</span>
              <span className="tabular shrink-0 text-sm font-bold text-amber-200">{s.mcq_count} MCQs</span>
            </li>
          ))}
        </ul>
      )}

      <div className="relative mt-5 flex flex-wrap gap-2">
        <span className={CHIP}>
          <ListChecks className="h-4 w-4 text-amber-200" aria-hidden /> {ov.total_mcqs} MCQs
        </span>
        <span className={CHIP}>
          <Clock3 className="h-4 w-4 text-amber-200" aria-hidden /> {c.mcq_duration_min} min
        </span>
        <span
          className={cn(
            CHIP,
            ready ? "text-emerald-100" : ov.total_available === 0 ? "text-rose-100" : "text-amber-100",
          )}
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          {ready
            ? "Full question bank ready"
            : ov.total_available === 0
              ? "No questions published yet"
              : `${ov.total_available} of ${ov.total_mcqs} questions available`}
        </span>
      </div>

      <div className="relative mt-auto pt-7">
        <StartButton
          endpoint="/attempts"
          body={{ category: c.code }}
          size="lg"
          variant="gold"
          disabled={ov.total_available === 0}
          confirmText={`Start the ${c.name} full mock now? The ${c.mcq_duration_min}-minute timer starts immediately.`}
        >
          Start full mock
        </StartButton>
      </div>
    </div>
  );
}

function EssayCard({ ov }: { ov: CategoryOverview }) {
  const e = ov.essays!;
  return (
    <div className={cn(GLASS, "p-6")}>
      <Sheen />
      <div className="relative flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-linear-to-br from-fuchsia-300 to-violet-500 text-white shadow-[0_8px_20px_-8px_rgb(192_132_252/0.9),inset_0_1px_0_rgb(255_255_255/0.5)]">
          <PenLine className="h-5 w-5" aria-hidden />
        </span>
        <h2 className="text-lg font-extrabold text-white">Essay practice</h2>
      </div>
      <p className="relative mt-3 text-sm leading-relaxed text-cyan-50/90">
        One argument essay (15 marks) and one narrative essay (10 marks) in {e.duration_min} minutes. Type them, or write on paper and score yourself.
      </p>
      <StartButton
        endpoint="/essay-practice"
        body={{ category: ov.category.code }}
        essays
        variant="secondary"
        className="relative mt-5"
        disabled={!e.argument || !e.narrative}
      >
        Start essay practice
      </StartButton>
    </div>
  );
}

function ExamRules({ minutes }: { minutes: number }) {
  const rules = [
    `The ${minutes}-minute timer starts as soon as you begin.`,
    "Refreshing the page will not stop the timer or lose your answers.",
    "Your MCQ score appears right after you submit, with every answer explained.",
  ];
  return (
    <div className={cn(GLASS, "p-6")}>
      <Sheen />
      <p className="relative flex items-center gap-2 font-bold text-white">
        <ShieldCheck className="h-5 w-5 text-cyan-200" aria-hidden /> Before you start
      </p>
      <ul className="relative mt-3 space-y-2 text-sm text-cyan-50/90">
        {rules.map((r) => (
          <li key={r} className="flex gap-2">
            <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-200" aria-hidden />
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Light on the glass: a soft top sheen and a rainbow streak. */
function Sheen() {
  return (
    <>
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/25 to-transparent" aria-hidden />
      <span
        className="pointer-events-none absolute -left-10 top-6 h-40 w-24 rotate-12 rounded-full bg-linear-to-b from-cyan-300/30 via-fuchsia-300/20 to-amber-200/20 blur-2xl"
        aria-hidden
      />
    </>
  );
}

/** The glowing backdrop: soft lights, sparkles and faint clock rings. */
function ClockStage() {
  const dots = [
    "left-[10%] top-[18%] h-1.5 w-1.5",
    "left-[31%] top-[6%] h-1 w-1",
    "left-[52%] top-[14%] h-2 w-2",
    "left-[71%] top-[5%] h-1 w-1",
    "left-[88%] top-[22%] h-1.5 w-1.5",
    "left-[18%] bottom-[10%] h-1 w-1",
    "left-[62%] bottom-[6%] h-2 w-2",
    "left-[94%] bottom-[34%] h-1 w-1",
  ];
  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
      <span className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-cyan-400/35 blur-3xl" />
      <span className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-sky-500/30 blur-3xl" />
      <span className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-teal-300/30 blur-3xl" />
      {/* Clock rings */}
      <span className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/15" />
      <span className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-dashed border-white/20" />
      <span className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-white/10" />
      {dots.map((d) => (
        <span key={d} className={cn("absolute rounded-full bg-white shadow-[0_0_10px_3px_rgb(255_255_255/0.6)]", d)} />
      ))}
    </div>
  );
}
