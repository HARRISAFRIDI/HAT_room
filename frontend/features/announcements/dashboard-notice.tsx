import Link from "next/link";
import { ArrowRight, CalendarDays, Megaphone } from "lucide-react";

import type { Announcements } from "@/lib/api/types";
import { cn, formatDay } from "@/lib/utils";

import { AnnouncementStage, daysLabel, GLASS, registerLine } from "./announcement-card";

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
    <AnnouncementStage className="mb-6 p-3">
      <Link
        href="/announcements"
        className={cn(GLASS, "group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-white/20 sm:px-5")}
      >
        <ul className="min-w-0 flex-1 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-amber-300 to-amber-500 text-[#0b1a3a] shadow-[inset_0_1px_0_rgb(255_255_255/0.6)]">
                <r.icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-bold text-white">{r.title}</span>
                {r.body && <span className="line-clamp-2 text-sm text-cyan-50/90">{r.body}</span>}
              </span>
            </li>
          ))}
        </ul>
        <ArrowRight className="h-5 w-5 shrink-0 text-white transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </AnnouncementStage>
  );
}
