import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { guidesFor, type CategoryGuide } from "@/lib/category-guides";
import { cn } from "@/lib/utils";

import { categoryPath } from "./category-links";

// The navy glass look shared by the home page, the HAT and USAT guides and the About page.

/** Large frosted panel: see-through white, a bright top edge and a soft shadow. */
export const GLASS =
  "relative rounded-[2rem] bg-linear-to-br from-white/[0.16] to-white/[0.05] ring-1 ring-inset ring-white/20 shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_30px_60px_-30px_rgb(0_0_0/0.8)]";

/** Small card, on its own or inside a panel. */
export const GLASS_CARD = "rounded-2xl bg-white/10 ring-1 ring-inset ring-white/15";

/** Added to a card that is a link. */
export const GLASS_LINK = "transition-[background-color,box-shadow] duration-200 hover:bg-white/[0.17]";

export const EXAM_TONE = {
  HAT: { accent: "text-amber-300", hover: "hover:ring-amber-300/70", bars: ["bg-amber-300", "bg-orange-400", "bg-rose-400"] },
  USAT: { accent: "text-cyan-300", hover: "hover:ring-cyan-300/70", bars: ["bg-cyan-300", "bg-sky-400", "bg-indigo-400"] },
} as const;

/** Every category of one test as glass cards, with its marks drawn to scale. */
export function GlassCategories({
  exam,
  details,
  className,
}: {
  exam: CategoryGuide["exam"];
  /** Extra line on each card, by category code. */
  details?: Record<string, string>;
  className?: string;
}) {
  const tone = EXAM_TONE[exam];
  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {guidesFor(exam).map((g, i, all) => {
        const sections = g.exam === "HAT" ? g.sections : g.sections.slice(2);
        return (
          <li key={g.slug} className={cn(all.length % 2 === 1 && i === all.length - 1 && "sm:col-span-2")}>
            <Link href={categoryPath(g)} className={cn("group flex h-full flex-col p-4", GLASS_CARD, GLASS_LINK, tone.hover)}>
              <span className="flex items-center justify-between gap-2">
                <span className={cn("text-xl font-extrabold tracking-tight", tone.accent)}>{g.code}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-white/70 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>{" "}
              <span className="mb-3 font-semibold text-white">{g.name.replace(/^.*\((.*)\)$/, "$1")}</span>{" "}
              {details?.[g.code] && <span className="-mt-2 mb-4 text-sm leading-relaxed text-blue-50/90">{details[g.code]} </span>}
              {/* How the marks split, drawn to scale */}
              <span className="mt-auto flex h-1.5 gap-1" aria-hidden>
                {sections.map((s, n) => (
                  <span key={s.name} className={cn("rounded-full", tone.bars[n])} style={{ flexGrow: s.mcqs }} />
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
  );
}

/** Icon, heading and text on a glass card. */
export function GlassInfo({
  icon: Icon,
  title,
  accent,
  className,
  children,
}: {
  icon: LucideIcon;
  title: ReactNode;
  accent: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <li className={cn("p-5", GLASS_CARD, className)}>
      <Icon className={cn("h-6 w-6", accent)} aria-hidden />
      <h3 className="mt-3 text-lg font-bold text-white">{title}</h3>
      <p className="mt-1 leading-relaxed text-blue-50/90">{children}</p>
    </li>
  );
}

/** Text link inside a glass card. */
export function InlineLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-white underline underline-offset-4 hover:text-amber-200">
      {children}
    </Link>
  );
}

/** A whole card that links to another page. */
export function GlassLink({ href, title, body, hover = EXAM_TONE.HAT.hover }: { href: string; title: string; body?: string; hover?: string }) {
  return (
    <Link href={href} className={cn("group flex h-full items-center justify-between gap-4 p-5", GLASS_CARD, GLASS_LINK, hover)}>
      <span>
        <span className="block text-lg font-bold text-white">{title}</span>
        {body && <span className="mt-1 block text-blue-50/90">{body}</span>}
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-white/70 transition-transform group-hover:translate-x-1" aria-hidden />
    </Link>
  );
}

/**
 * The coloured light behind a full glass page. The pattern repeats down the page, so the
 * colours stay the same size however long the page is, and it fades out above the footer.
 */
export function PageBackdrop() {
  return (
    <div className="absolute inset-0 -z-10 mask-[linear-gradient(to_bottom,black_calc(100%-20rem),transparent)]" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(36rem_28rem_at_90%_18rem,rgb(6_182_212/0.36),transparent_70%),radial-gradient(34rem_30rem_at_4%_46rem,rgb(245_158_11/0.28),transparent_70%),radial-gradient(44rem_30rem_at_78%_74rem,rgb(79_70_229/0.55),transparent_70%)] bg-size-[100%_94rem] bg-repeat-y" />
      <div className="absolute inset-x-0 top-0 h-[40rem] bg-[linear-gradient(rgb(255_255_255/0.1)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.1)_1px,transparent_1px)] bg-size-[44px_44px] mask-[radial-gradient(ellipse_at_75%_45%,black_10%,transparent_65%)]" />
    </div>
  );
}
