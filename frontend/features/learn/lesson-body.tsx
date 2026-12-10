import type { ReactNode } from "react";
import {
  AlertTriangle,
  BookMarked,
  Brain,
  ChevronDown,
  HelpCircle,
  Info,
  Lightbulb,
  PencilLine,
  Puzzle,
  Sigma,
  Sparkles,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type LessonBlock =
  | { t: "h" | "h3" | "p"; text: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "callout"; kind: CalloutKind; text: string; solution?: string; ur?: string };

export type CalloutKind =
  | "concept"
  | "tip"
  | "trick"
  | "definition"
  | "example"
  | "solution"
  | "formula"
  | "note"
  | "remember"
  | "analogy"
  | "mistake"
  | "question";

/** The order every topic follows. Shown to students as a reading guide. */
export const LEARNING_PATH: CalloutKind[] = ["concept", "definition", "formula", "example", "tip", "remember", "analogy"];

export const CALLOUT: Record<CalloutKind, { label: string; icon: typeof Zap; box: string; chip: string; title: string }> = {
  concept: { label: "Concept", icon: Sparkles, box: "", chip: "bg-forest-900", title: "text-forest-700" },
  tip: { label: "Tip", icon: Lightbulb, box: "border-emerald-200 bg-emerald-50", chip: "bg-emerald-600", title: "text-emerald-800" },
  trick: { label: "Shortcut trick", icon: Zap, box: "border-indigo-200 bg-indigo-50", chip: "bg-indigo-600", title: "text-indigo-800" },
  definition: { label: "Definition", icon: BookMarked, box: "border-forest-100 bg-white", chip: "bg-forest-900", title: "text-forest-700" },
  formula: { label: "Formula", icon: Sigma, box: "", chip: "bg-sky-400", title: "text-sky-200" },
  note: { label: "Note", icon: Info, box: "border-sky-200 bg-sky-50", chip: "bg-sky-600", title: "text-sky-800" },
  remember: { label: "Remember", icon: Brain, box: "", chip: "bg-amber-500", title: "text-amber-900" },
  analogy: { label: "Think of it like this", icon: Puzzle, box: "border-violet-200 bg-violet-50", chip: "bg-violet-600", title: "text-violet-800" },
  mistake: { label: "Common mistake", icon: AlertTriangle, box: "border-rose-200 bg-rose-50", chip: "bg-rose-600", title: "text-rose-800" },
  example: { label: "Worked example", icon: PencilLine, box: "border-slate-200 bg-white", chip: "bg-slate-800", title: "text-slate-800" },
  question: { label: "Try this", icon: HelpCircle, box: "border-amber-200 bg-amber-50", chip: "bg-amber-500", title: "text-amber-800" },
  solution: { label: "Solution", icon: PencilLine, box: "border-emerald-200 bg-white", chip: "bg-emerald-600", title: "text-emerald-800" },
};

/** Renders **bold** inside plain text. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <strong key={i} className="font-semibold text-slate-900">{p}</strong> : p))}
    </>
  );
}

function Label({ kind, className }: { kind: CalloutKind; className?: string }) {
  const c = CALLOUT[kind] ?? CALLOUT.note;
  const Icon = c.icon;
  return (
    <p className={cn("flex items-center gap-2 text-sm font-bold", c.title, className)}>
      <span className={cn("grid h-6 w-6 place-items-center rounded-md text-white", c.chip)}>
        <Icon className="h-3.5 w-3.5" aria-hidden />
      </span>
      {c.label}
    </p>
  );
}

/** One short Urdu line under an English tip or note. */
function Urdu({ text, className }: { text: string; className?: string }) {
  return (
    <p lang="ur" dir="rtl" className={cn("urdu mt-2 text-right text-[17px] text-slate-700", className)}>
      {text}
    </p>
  );
}

function Solution({ b }: { b: Extract<LessonBlock, { t: "callout" }> }) {
  return (
    <details className="group mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 [&::-webkit-details-marker]:hidden">
        <span>{b.kind === "question" ? "Show answer" : "Tried it? Show the solution"}</span>
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="whitespace-pre-line border-t border-emerald-200 px-4 py-3 text-[15px] leading-7 text-slate-800">
        <Rich text={b.solution!} />
      </div>
    </details>
  );
}

function Callout({ b, compact }: { b: Extract<LessonBlock, { t: "callout" }>; compact: boolean }) {
  const c = CALLOUT[b.kind] ?? CALLOUT.note;
  const body = compact ? "text-sm leading-6" : "text-[16px] leading-7";

  // Concept: the big idea of the topic, set large with a blue rule, no box.
  if (b.kind === "concept") {
    return (
      <div className="border-l-4 border-forest-900 pl-4 sm:pl-5">
        <Label kind="concept" className="mb-1.5" />
        <p className={cn("font-semibold text-forest-950", compact ? "text-base leading-7" : "text-[19px] leading-8 sm:text-xl")}>
          <Rich text={b.text} />
        </p>
        {b.ur && <Urdu text={b.ur} />}
      </div>
    );
  }

  // Formula: a dark board, one line per formula.
  if (b.kind === "formula") {
    const lines = b.text.split(/\s{3,}|\n/).filter(Boolean);
    return (
      <div className="rounded-2xl bg-forest-950 p-4 text-white sm:p-5">
        <Label kind="formula" />
        <div className="mt-3 space-y-2">
          {lines.map((ln, i) => (
            <p key={i} className={cn("rounded-lg bg-white/8 px-3 py-2 font-semibold tracking-wide text-white", compact ? "text-sm" : "text-[17px]")}>
              {ln}
            </p>
          ))}
        </div>
      </div>
    );
  }

  // Remember: a sticky note.
  if (b.kind === "remember") {
    return (
      <div className={cn("relative rounded-md bg-amber-100 p-4 shadow-[0_6px_16px_-8px_rgb(146_64_14/0.45)] sm:p-5", !compact && "sm:-rotate-[0.6deg]")}>
        <span className="absolute -top-2 left-1/2 h-4 w-16 -translate-x-1/2 rotate-2 rounded-sm bg-amber-200/80" aria-hidden />
        <Label kind="remember" />
        <p className={cn("mt-2 text-amber-950", body)}>
          <Rich text={b.text} />
        </p>
        {b.ur && <Urdu text={b.ur} className="text-amber-900" />}
      </div>
    );
  }

  // Definition: a dictionary entry with a tab.
  if (b.kind === "definition") {
    return (
      <div className="pt-3">
        <div className="relative rounded-2xl border border-forest-100 bg-white p-4 pt-5 sm:p-5 sm:pt-6">
          <span className="absolute -top-3 left-4 inline-flex items-center gap-1.5 rounded-full bg-forest-900 px-3 py-1 text-xs font-bold text-white">
            <BookMarked className="h-3.5 w-3.5" aria-hidden /> Definition
          </span>
          <p className={cn("text-slate-800", body)}>
            <Rich text={b.text} />
          </p>
        </div>
      </div>
    );
  }

  const worked = (b.kind === "example" || b.kind === "question") && b.solution;
  return (
    <div className={cn("rounded-2xl border p-4 sm:p-5", c.box, b.kind === "example" && "shadow-[0_1px_3px_rgba(15,23,42,0.06)]")}>
      <Label kind={b.kind} />
      <div className={cn("mt-2.5 whitespace-pre-line text-slate-800", body, b.kind === "analogy" && "italic text-violet-950")}>
        <Rich text={b.text} />
      </div>
      {b.ur && <Urdu text={b.ur} className="border-t border-black/5 pt-1" />}
      {worked && <Solution b={b} />}
    </div>
  );
}

export function headingId(i: number) {
  return `s-${i}`;
}

/** Topic headings in reading order, for the contents card and side menu. */
export function lessonTopics(blocks: LessonBlock[]) {
  return blocks.flatMap((b, i) => (b.t === "h" ? [{ id: headingId(i), text: b.text }] : []));
}

export function LessonBody({ blocks, compact = false }: { blocks: LessonBlock[]; compact?: boolean }) {
  const headIdx = blocks.flatMap((b, i) => (b.t === "h" ? [i] : []));
  const total = headIdx.length;
  const out: ReactNode[] = blocks.map((b, i) => {
    switch (b.t) {
      case "h": {
        const n = headIdx.indexOf(i) + 1;
        return (
          <header key={i} id={headingId(i)} className={cn("scroll-mt-24", i > 0 && (compact ? "pt-3" : "mt-6 border-t border-slate-200 pt-8"))}>
            {total > 1 && (
              <p className="text-sm font-semibold text-forest-700">
                Topic {n} of {total}
              </p>
            )}
            <h2 className={cn("font-extrabold tracking-tight text-forest-950", compact ? "text-lg" : "mt-1 text-2xl sm:text-[26px]")}>{b.text}</h2>
          </header>
        );
      }
      case "h3":
        return (
          <h3 key={i} className="pt-2 text-lg font-semibold text-slate-900">
            {b.text}
          </h3>
        );
      case "p":
        return (
          <p key={i} className={cn("text-slate-700", compact ? "text-sm leading-6" : "text-[17px] leading-8")}>
            <Rich text={b.text} />
          </p>
        );
      case "ul":
      case "ol": {
        const Tag = b.t === "ul" ? "ul" : "ol";
        return (
          <Tag key={i} className={cn("space-y-2.5", compact ? "text-sm" : "text-[16px] leading-7")}>
            {b.items.map((it, j) => (
              <li key={j} className="flex gap-3 text-slate-700">
                {b.t === "ul" ? (
                  <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-forest-900" aria-hidden />
                ) : (
                  <span className="tabular mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-forest-50 text-xs font-bold text-forest-700">
                    {j + 1}
                  </span>
                )}
                <span>
                  <Rich text={it} />
                </span>
              </li>
            ))}
          </Tag>
        );
      }
      case "callout":
        return <Callout key={i} b={b} compact={compact} />;
      default:
        return null;
    }
  });
  return <div className={compact ? "space-y-3" : "space-y-6"}>{out}</div>;
}
