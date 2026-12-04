/**
 * Colour families for cards. Restrained on purpose: the logo blue leads, and the
 * other hues are muted accents so neighbouring cards stay distinguishable without
 * turning the page into a rainbow. Keys are kept so callers do not change.
 * Class strings are written out in full so Tailwind sees them.
 */
export const HUES = {
  blue: {
    grad: "hero-surface",
    tile: "bg-forest-50 text-forest-900 ring-1 ring-inset ring-forest-100",
    soft: "bg-forest-50",
    softBorder: "border-forest-100",
    text: "text-forest-900",
    bar: "bg-forest-900",
    dot: "bg-forest-900",
    line: "bg-forest-900",
    hover: "hover:border-blue-300 hover:shadow-hover",
  },
  violet: {
    grad: "bg-linear-to-br from-indigo-500 to-indigo-800",
    tile: "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100",
    soft: "bg-indigo-50",
    softBorder: "border-indigo-100",
    text: "text-indigo-700",
    bar: "bg-indigo-500",
    dot: "bg-indigo-500",
    line: "bg-indigo-500",
    hover: "hover:border-indigo-300 hover:shadow-hover",
  },
  emerald: {
    grad: "bg-linear-to-br from-teal-600 to-teal-800",
    tile: "bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-100",
    soft: "bg-teal-50",
    softBorder: "border-teal-100",
    text: "text-teal-700",
    bar: "bg-teal-500",
    dot: "bg-teal-500",
    line: "bg-teal-500",
    hover: "hover:border-teal-300 hover:shadow-hover",
  },
  orange: {
    grad: "bg-linear-to-br from-amber-600 to-amber-800",
    tile: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-100",
    soft: "bg-amber-50",
    softBorder: "border-amber-100",
    text: "text-amber-700",
    bar: "bg-amber-500",
    dot: "bg-amber-500",
    line: "bg-amber-500",
    hover: "hover:border-amber-300 hover:shadow-hover",
  },
  sky: {
    grad: "bg-linear-to-br from-sky-600 to-sky-800",
    tile: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-100",
    soft: "bg-sky-50",
    softBorder: "border-sky-100",
    text: "text-sky-700",
    bar: "bg-sky-500",
    dot: "bg-sky-500",
    line: "bg-sky-500",
    hover: "hover:border-sky-300 hover:shadow-hover",
  },
  rose: {
    grad: "hero-navy",
    tile: "bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200",
    soft: "bg-slate-100",
    softBorder: "border-slate-200",
    text: "text-slate-700",
    bar: "bg-slate-500",
    dot: "bg-slate-500",
    line: "bg-slate-500",
    hover: "hover:border-slate-300 hover:shadow-hover",
  },
} as const;

export type HueName = keyof typeof HUES;
export type Hue = (typeof HUES)[HueName];

const ORDER: HueName[] = ["blue", "violet", "emerald", "orange", "sky", "rose"];

/** Stable hue for the n-th card in a list. */
export function hueAt(i: number): Hue {
  return HUES[ORDER[((i % ORDER.length) + ORDER.length) % ORDER.length]];
}

/** Colour for a score or accuracy percentage: green 70+, amber 40+, red below. */
export function scoreTone(p: number) {
  if (p >= 70) return { text: "text-emerald-700", bar: "bg-emerald-500", soft: "bg-emerald-50" };
  if (p >= 40) return { text: "text-amber-700", bar: "bg-amber-500", soft: "bg-amber-50" };
  return { text: "text-rose-700", bar: "bg-rose-500", soft: "bg-rose-50" };
}
