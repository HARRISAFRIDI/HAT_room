import type { ReactNode } from "react";
import { Clock3, ExternalLink, Megaphone, Pin } from "lucide-react";

import type { Announcement } from "@/lib/api/types";
import { cn, formatDay } from "@/lib/utils";

/** Frosted glass, the same as the Mock Tests cards. */
export const GLASS =
  "relative overflow-hidden rounded-3xl border border-white/35 bg-white/[0.12] text-white shadow-[0_24px_50px_-24px_rgb(3_10_30/0.9),inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(255_255_255/0.12)] backdrop-blur-xl";

/** "Today", "Tomorrow", "In 12 days"; null once the day has passed. */
export function daysLabel(days: number | null): string | null {
  if (days === null || days < 0) return null;
  return days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
}

/** Registration line of a test date: open until a day, or closed. */
export function registerLine(a: Announcement): string | null {
  if (!a.register_by || a.register_days_left === null) return null;
  if (a.register_days_left < 0) return `Registration closed on ${formatDay(a.register_by)}`;
  if (a.register_days_left === 0) return "Last day to register is today";
  return `Register by ${formatDay(a.register_by)}`;
}

export function AnnouncementCard({ a }: { a: Announcement }) {
  const isDate = a.kind === "test_date" && a.test_date;
  const left = daysLabel(a.days_left);
  const register = registerLine(a);
  const closed = a.register_days_left !== null && a.register_days_left < 0;
  const urgent = a.register_days_left !== null && a.register_days_left >= 0 && a.register_days_left <= 3;
  return (
    <article className={cn(GLASS, "flex h-full gap-4 p-5 transition-transform duration-300 motion-safe:hover:-translate-y-1 sm:gap-5 sm:p-6")}>
      <Sheen />
      {isDate ? (
        <DateTile day={a.test_date!} />
      ) : (
        <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-cyan-300 to-teal-500 text-[#04263f] shadow-[0_8px_20px_-8px_rgb(34_211_238/0.9),inset_0_1px_0_rgb(255_255_255/0.6)]">
          <Megaphone className="h-5 w-5" aria-hidden />
        </span>
      )}
      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-cyan-50 ring-1 ring-white/30">{a.exam ?? "All tests"}</span>
          {isDate && (
            <span className={cn("rounded-full px-2.5 py-1", left ? "bg-amber-300 text-[#0b1a3a]" : "bg-white/10 text-cyan-50 ring-1 ring-white/20")}>
              {left ?? "This test has been held"}
            </span>
          )}
          {a.pinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-amber-200 ring-1 ring-white/20">
              <Pin className="h-3 w-3" aria-hidden /> Pinned
            </span>
          )}
        </div>
        <h3 className="mt-3 text-lg font-extrabold leading-snug text-white [overflow-wrap:anywhere]">{a.title}</h3>
        {isDate && <p className="mt-1 font-bold text-amber-200">{formatDay(a.test_date!)}</p>}
        {register && (
          <p className={cn("mt-1.5 flex items-start gap-1.5 text-sm font-semibold", closed ? "text-cyan-50/75" : urgent ? "text-rose-200" : "text-cyan-50")}>
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {register}
          </p>
        )}
        {a.body && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-cyan-50/90 [overflow-wrap:anywhere]">{a.body}</p>}
        {(a.link_url || a.published_at) && (
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-4 text-xs text-cyan-50/80">
            {a.link_url && (
              <a
                href={a.link_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-white/15 px-3.5 text-sm font-bold text-white ring-1 ring-white/30 transition-colors hover:bg-white/25"
              >
                Open the link <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            )}
            {a.published_at && <span>Posted {postedOn(a.published_at)}</span>}
          </div>
        )}
      </div>
    </article>
  );
}

/** The test day as a calendar leaf. The full date is written out beside it. */
function DateTile({ day }: { day: string }) {
  const month = new Date(`${day.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
  return (
    <span
      className="relative block h-fit w-14 shrink-0 overflow-hidden rounded-2xl bg-white text-center shadow-[0_10px_24px_-10px_rgb(251_191_36/0.9)] sm:w-16"
      aria-hidden
    >
      <span className="block bg-linear-to-r from-amber-300 to-amber-500 py-1 text-xs font-extrabold uppercase text-[#0b1a3a]">{month}</span>
      <span className="tabular block py-1.5 text-2xl font-extrabold text-[#0b1a3a] sm:text-3xl">{Number(day.slice(8, 10))}</span>
    </span>
  );
}

/** The glowing stage the glass cards sit on. */
export function AnnouncementStage({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#061a3a] via-[#0b3a6b] to-[#0e7490]", className)}>
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <span className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-cyan-400/30 blur-3xl" />
        <span className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-sky-500/30 blur-3xl" />
        <span className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-teal-300/25 blur-3xl" />
        <span className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/15" />
        <span className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-dashed border-white/20" />
      </div>
      {children}
    </div>
  );
}

/** Light on the glass: a soft top sheen and a rainbow streak. */
function Sheen() {
  return (
    <>
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-white/15 to-transparent" aria-hidden />
      <span
        className="pointer-events-none absolute -left-10 top-6 h-40 w-24 rotate-12 rounded-full bg-linear-to-b from-cyan-300/30 via-fuchsia-300/20 to-amber-200/20 blur-2xl"
        aria-hidden
      />
    </>
  );
}

/** The day it was posted, in Pakistan. */
function postedOn(iso: string) {
  return formatDay(new Date(new Date(iso).getTime() + 5 * 3600_000).toISOString().slice(0, 10));
}
