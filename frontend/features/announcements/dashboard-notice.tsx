import Link from "next/link";
import { ArrowRight, CalendarDays, Megaphone } from "lucide-react";

import type { Announcements } from "@/lib/api/types";
import { formatDay } from "@/lib/utils";

import { daysLabel, registerLine } from "./announcement-card";

const WEEK = 7 * 24 * 3600_000;

/** Dashboard: the next test date, and one pinned or recent post. Nothing to say, nothing shown. */
export function DashboardNotice({ data, now }: { data: Announcements; now: number }) {
  const next = data.test_dates[0];
  const news = data.news.find((n) => n.kind === "news" && (n.pinned || (n.published_at && now - new Date(n.published_at).getTime() < WEEK)));
  const rows = [
    next && {
      id: next.id,
      icon: CalendarDays,
      title: next.title,
      body: [formatDay(next.test_date!), daysLabel(next.days_left), registerLine(next)].filter(Boolean).join(" · "),
    },
    news && { id: news.id, icon: Megaphone, title: news.title, body: news.body },
  ].filter((r) => !!r);
  if (!rows.length) return null;
  return (
    <Link
      href="/announcements"
      aria-label="Open announcements"
      className="group mb-6 flex items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4 shadow-card transition-colors hover:border-blue-200"
    >
      <ul className="min-w-0 flex-1 space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-3">
            <r.icon className="h-5 w-5 shrink-0 text-amber-600" aria-hidden />
            <span className="min-w-0">
              <span className="block truncate font-bold text-forest-950">{r.title}</span>
              {r.body && <span className="line-clamp-2 text-sm text-muted">{r.body}</span>}
            </span>
          </li>
        ))}
      </ul>
      <ArrowRight className="h-5 w-5 shrink-0 text-blue-700 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
