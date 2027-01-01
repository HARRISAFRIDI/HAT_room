import {
  BookOpen,
  Brain,
  CalendarCheck,
  LayoutDashboard,
  NotebookPen,
  PenLine,
  ScrollText,
  Target,
  Timer,
  Zap,
  type LucideIcon,
} from "lucide-react";

// Chart colours: the validated categorical palette (dataviz skill, light surface).
// A colour belongs to one feature everywhere, so a reader who learns "Past papers is blue"
// can trust it on every chart. Essays (the 9th feature) take the neutral "other" grey.
export const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"] as const;
export const OTHER = "#a3acb9";

export type FeatureKey =
  | "past_papers"
  | "learn"
  | "practice"
  | "quizzes"
  | "mocks"
  | "memorize"
  | "mistakes"
  | "study_plans"
  | "essays";

export const FEATURE: Record<FeatureKey, { label: string; color: string; icon: LucideIcon; unit: [string, string] }> = {
  past_papers: { label: "Past papers", color: SERIES[0], icon: ScrollText, unit: ["paper", "papers"] },
  mocks: { label: "Mock tests", color: SERIES[1], icon: Timer, unit: ["mock", "mocks"] },
  practice: { label: "Practice", color: SERIES[2], icon: Target, unit: ["session", "sessions"] },
  quizzes: { label: "Quizzes", color: SERIES[3], icon: Zap, unit: ["quiz", "quizzes"] },
  learn: { label: "Learn", color: SERIES[4], icon: BookOpen, unit: ["lesson", "lessons"] },
  memorize: { label: "Memorize", color: SERIES[5], icon: Brain, unit: ["card", "cards"] },
  study_plans: { label: "Study plans", color: SERIES[6], icon: CalendarCheck, unit: ["plan", "plans"] },
  mistakes: { label: "Mistake notebook", color: SERIES[7], icon: NotebookPen, unit: ["revision", "revisions"] },
  essays: { label: "Essays", color: OTHER, icon: PenLine, unit: ["essay", "essays"] },
};

const EXAM_FIXED: Record<string, string> = { HAT: SERIES[0], USAT: SERIES[1] };
// Tests added later take the remaining hues, chosen from the code so a test keeps its colour.
const EXAM_SPARE = [SERIES[6], SERIES[2], SERIES[4], SERIES[3], SERIES[5]];

/** The colour of a test on every chart and tree: HAT blue, USAT orange, new tests a stable spare hue. */
export function examColor(code: string | null | undefined): string {
  if (!code || code === "None") return OTHER;
  if (EXAM_FIXED[code]) return EXAM_FIXED[code];
  let h = 0;
  for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return EXAM_SPARE[h % EXAM_SPARE.length];
}

/** Pages the student app reports (POST /me/visits), keyed by the first path segment. */
export const AREA_BY_PATH: Record<string, string> = {
  dashboard: "dashboard",
  "study-plans": "study_plans",
  "past-papers": "past_papers",
  learn: "learn",
  practice: "practice",
  quizzes: "quizzes",
  mocks: "mocks",
  memorize: "memorize",
  mistakes: "mistakes",
  history: "history",
  results: "results",
  forum: "forum",
  more: "more",
  profile: "profile",
};

export const AREA_LABEL: Record<string, { label: string; icon: LucideIcon }> = {
  dashboard: { label: "Dashboard", icon: LayoutDashboard },
  history: { label: "History", icon: CalendarCheck },
  results: { label: "Results", icon: Target },
  forum: { label: "Forum", icon: PenLine },
  more: { label: "More", icon: LayoutDashboard },
  profile: { label: "Profile", icon: LayoutDashboard },
  ...Object.fromEntries(Object.entries(FEATURE).map(([k, v]) => [k, { label: v.label, icon: v.icon }])),
};

/** Keep at most `keep` slices and fold the rest into "Other". */
export function foldSlices<T extends { label: string; value: number; color: string }>(items: T[], keep = 5) {
  const sorted = [...items].filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
  if (sorted.length <= keep + 1) return sorted;
  const rest = sorted.slice(keep).reduce((a, i) => a + i.value, 0);
  return [...sorted.slice(0, keep), { label: "Other", value: rest, color: OTHER }];
}

export function timeAgo(iso: string | null | undefined, { relativeOnly = false } = {}): string {
  if (!iso) return "never";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (relativeOnly || s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-PK", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" });
}

/** "2026-12-10" -> "10 Dec" */
export function shortDay(d: string) {
  const [, m, day] = d.split("-").map(Number);
  return `${day} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]}`;
}
