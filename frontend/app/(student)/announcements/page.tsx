import type { Metadata } from "next";
import { Megaphone } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Card, EmptyState } from "@/components/ui/card";
import { AnnouncementCard } from "@/features/announcements/announcement-card";
import { pageApi, requireUser } from "@/lib/api/server";
import type { Announcements } from "@/lib/api/types";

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
      <section aria-labelledby="dates" className="scroll-mt-20">
        <h2 id="dates" className="mb-3 scroll-mt-20 text-lg font-bold">
          Upcoming test dates
        </h2>
        {data.test_dates.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {data.test_dates.map((a) => (
              <AnnouncementCard key={a.id} a={a} />
            ))}
          </div>
        ) : (
          <Card className="p-5 text-sm text-muted">No test date has been announced yet. We will post it here when it is.</Card>
        )}
        <p className="mt-3 text-xs text-muted">Always confirm dates on HEC&apos;s own website before you register or travel.</p>
      </section>

      <section aria-labelledby="news" className="mt-8">
        <h2 id="news" className="mb-3 text-lg font-bold">
          News
        </h2>
        {data.news.length ? (
          <div className="space-y-4">
            {data.news.map((a) => (
              <AnnouncementCard key={a.id} a={a} />
            ))}
          </div>
        ) : (
          <Card>
            <EmptyState icon={<Megaphone className="h-5 w-5" aria-hidden />} title="No news yet" description="Updates from the HATroom team will appear here." />
          </Card>
        )}
      </section>
    </>
  );
}
