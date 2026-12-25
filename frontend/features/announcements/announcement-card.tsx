import { CalendarDays, ExternalLink, Megaphone, Pin } from "lucide-react";

import { Badge } from "@/components/ui/card";
import type { Announcement } from "@/lib/api/types";
import { cn, formatDay } from "@/lib/utils";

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
  const Icon = isDate ? CalendarDays : Megaphone;
  return (
    <article className="flex gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <span
        className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-2xl", isDate ? "bg-amber-100 text-amber-700" : "bg-blue-50 text-blue-700")}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-forest-950 [overflow-wrap:anywhere]">{a.title}</h3>
          <Badge tone="forest">{a.exam ?? "All tests"}</Badge>
          {a.pinned && (
            <Badge>
              <Pin className="h-3 w-3" aria-hidden /> Pinned
            </Badge>
          )}
        </div>
        {isDate && (
          <p className="mt-1.5 text-lg font-extrabold text-forest-950">
            {formatDay(a.test_date!)}
            <span className="ml-2 text-sm font-semibold text-muted">{left ?? "This test has been held"}</span>
          </p>
        )}
        {register && (
          <p className={cn("mt-0.5 text-sm font-semibold", a.register_days_left! < 0 ? "text-muted" : a.register_days_left! <= 3 ? "text-danger" : "text-ink-soft")}>
            {register}
          </p>
        )}
        {a.body && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft [overflow-wrap:anywhere]">{a.body}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          {a.link_url && (
            <a
              href={a.link_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-8 items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
            >
              Open the link <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
          {a.published_at && <span>Posted {postedOn(a.published_at)}</span>}
        </div>
      </div>
    </article>
  );
}

/** The day it was posted, in Pakistan. */
function postedOn(iso: string) {
  return formatDay(new Date(new Date(iso).getTime() + 5 * 3600_000).toISOString().slice(0, 10));
}
