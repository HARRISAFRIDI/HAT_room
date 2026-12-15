import type { ForumSection } from "@/lib/api/types";

export const SECTION_LABEL: Record<ForumSection, string> = {
  general: "General",
  verbal: "Verbal",
  analytical: "Analytical",
  quantitative: "Quantitative",
  subjects: "Subjects (USAT)",
  admissions: "Admissions & tests",
};

/** Dot colour per section, so a thread's topic reads at a glance in the list. */
export const SECTION_DOT: Record<ForumSection, string> = {
  general: "bg-slate-400",
  verbal: "bg-blue-500",
  analytical: "bg-violet-500",
  quantitative: "bg-emerald-500",
  subjects: "bg-orange-500",
  admissions: "bg-rose-500",
};

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "5 minutes ago", "yesterday", "3 weeks ago". */
export function ago(iso: string): string {
  const sec = (new Date(iso).getTime() - Date.now()) / 1000;
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.35, "week"],
    [12, "month"],
    [Infinity, "year"],
  ];
  let v = sec;
  for (const [n, unit] of steps) {
    if (Math.abs(v) < n) return rtf.format(Math.round(v), unit);
    v /= n;
  }
  return "";
}

export function initials(name: string): string {
  const p = name.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase() || "?";
}
