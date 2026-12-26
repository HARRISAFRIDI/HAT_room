import type { Metadata } from "next";
import { CalendarDays, Megaphone } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { AnnouncementCard, AnnouncementStage, GLASS } from "@/features/announcements/announcement-card";
import { pageApi, requireUser } from "@/lib/api/server";
import type { Announcements } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Announcements" };

export default async function AnnouncementsPage() {
  const [me, data] = await Promise.all([
    requireUser("/announcements"),
    pageApi<Announcements>("/me/announcements", {}, "/announcements"),
  ]);
  return (
    <>
      <PageHeader
        eyebrow="Resources"
        title="Announcements"
        description={`${me.target_exam ?? "HAT and USAT"} test dates and news from the HATroom team.`}
      />
      <AnnouncementStage className="px-4 py-7 sm:px-7 sm:py-9">
        <section aria-labelledby="dates">
          <h2 id="dates" className="mb-4 flex scroll-mt-20 items-center gap-2 text-xl font-extrabold text-white">
            <CalendarDays className="h-5 w-5 text-amber-200" aria-hidden /> Upcoming test dates
          </h2>
          {data.test_dates.length ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {data.test_dates.map((a) => (
                <AnnouncementCard key={a.id} a={a} />
              ))}
            </div>
          ) : (
            <p className={cn(GLASS, "p-5 text-sm")}>No test date has been announced yet. We will post it here when it is.</p>
          )}
          <p className="mt-4 text-xs text-cyan-50/85">Always confirm dates on HEC&apos;s own website before you register or travel.</p>
        </section>

        <section aria-labelledby="news" className="mt-9">
          <h2 id="news" className="mb-4 flex items-center gap-2 text-xl font-extrabold text-white">
            <Megaphone className="h-5 w-5 text-cyan-200" aria-hidden /> News
          </h2>
          {data.news.length ? (
            <div className="space-y-5">
              {data.news.map((a) => (
                <AnnouncementCard key={a.id} a={a} />
              ))}
            </div>
          ) : (
            <div className={cn(GLASS, "p-8 text-center")}>
              <p className="font-bold">No news yet</p>
              <p className="mt-1 text-sm text-cyan-50/85">Updates from the HATroom team will appear here.</p>
            </div>
          )}
        </section>
      </AnnouncementStage>
    </>
  );
}
