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
  Sigma,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type LessonBlock =
  | { t: "h" | "h3" | "p"; text: string }
  | { t: "ul" | "ol"; items: string[] }
  | { t: "callout"; kind: CalloutKind; text: string; solution?: string };

export type CalloutKind =
  | "tip"
  | "trick"
  | "definition"
  | "example"
  | "solution"
  | "formula"
  | "note"
  | "remember"
  | "mistake"
  | "question";

export const CALLOUT: Record<CalloutKind, { label: string; icon: typeof Zap; box: string; chip: string; title: string }> = {
  tip: { label: "Tip", icon: Lightbulb, box: "border-emerald-200 bg-emerald-50/70", chip: "bg-emerald-500", title: "text-emerald-800" },
  trick: { label: "Shortcut trick", icon: Zap, box: "border-violet-200 bg-violet-50/70", chip: "bg-violet-500", title: "text-violet-800" },
  definition: { label: "Definition", icon: BookMarked, box: "border-blue-200 bg-blue-50/70", chip: "bg-blue-500", title: "text-blue-800" },
  formula: { label: "Formula", icon: Sigma, box: "border-indigo-200 bg-indigo-50/70", chip: "bg-indigo-500", title: "text-indigo-800" },
  note: { label: "Note", icon: Info, box: "border-sky-200 bg-sky-50/70", chip: "bg-sky-500", title: "text-sky-800" },
  remember: { label: "Remember", icon: Brain, box: "border-amber-200 bg-amber-50/70", chip: "bg-amber-500", title: "text-amber-800" },
  mistake: { label: "Common mistake", icon: AlertTriangle, box: "border-rose-200 bg-rose-50/70", chip: "bg-rose-500", title: "text-rose-800" },
  example: { label: "Example", icon: PencilLine, box: "border-slate-200 bg-white", chip: "bg-slate-700", title: "text-slate-800" },
  question: { label: "Try this", icon: HelpCircle, box: "border-orange-200 bg-orange-50/70", chip: "bg-orange-500", title: "text-orange-800" },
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

function Callout({ b }: { b: Extract<LessonBlock, { t: "callout" }> }) {
  const c = CALLOUT[b.kind] ?? CALLOUT.note;
  const Icon = c.icon;
  const worked = (b.kind === "example" || b.kind === "question") && b.solution;
  return (
    <div className={cn("rounded-2xl border p-4 sm:p-5", c.box, b.kind === "example" && "shadow-[0_1px_3px_rgba(15,23,42,0.05)]")}>
      <p className={cn("flex items-center gap-2 text-xs font-bold uppercase tracking-wider", c.title)}>
        <span className={cn("grid h-6 w-6 place-items-center rounded-lg text-white", c.chip)}>
          <Icon className="h-3.5 w-3.5" aria-hidden />
        </span>
        {c.label}
      </p>
      <div
        className={cn(
          "mt-2.5 whitespace-pre-line text-[16px] leading-7 text-slate-800",
          b.kind === "formula" && "font-mono text-[15px] font-medium text-indigo-950",
        )}
      >
        <Rich text={b.text} />
      </div>
      {worked && (
        <details className="group mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-2.5 text-sm font-semibold text-emerald-800 [&::-webkit-details-marker]:hidden">
            {b.kind === "question" ? "Show answer" : "Show solution"}
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <div className="whitespace-pre-line border-t border-emerald-200 px-4 py-3 text-[15px] leading-7 text-slate-800">
            <Rich text={b.solution!} />
          </div>
        </details>
      )}
    </div>
  );
}

export function headingId(i: number) {
  return `s-${i}`;
}

export function LessonBody({ blocks, compact = false }: { blocks: LessonBlock[]; compact?: boolean }) {
  const out: ReactNode[] = blocks.map((b, i) => {
    switch (b.t) {
      case "h":
        return (
          <h2 key={i} id={headingId(i)} className={cn("scroll-mt-24 font-bold tracking-tight text-slate-900", compact ? "pt-2 text-lg" : "pt-4 text-[22px]")}>
            {b.text}
          </h2>
        );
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
          <Tag key={i} className={cn("space-y-2", compact ? "text-sm" : "text-[17px] leading-7")}>
            {b.items.map((it, j) => (
              <li key={j} className="flex gap-3 text-slate-700">
                {b.t === "ul" ? (
                  <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" aria-hidden />
                ) : (
                  <span className="tabular mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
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
        return <Callout key={i} b={b} />;
      default:
        return null;
    }
  });
  return <div className={compact ? "space-y-3" : "space-y-5"}>{out}</div>;
}
