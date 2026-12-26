import type { Metadata } from "next";
import { Megaphone } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Badge, Card, EmptyState } from "@/components/ui/card";
import { ActionButton } from "@/features/admin/action-button";
import type { Taxonomy } from "@/features/admin/types";
import { AnnouncementCard, AnnouncementStage } from "@/features/announcements/announcement-card";
import { AnnouncementForm, VisibilityButton } from "@/features/announcements/announcement-form";
import { pageApi, requireAdmin } from "@/lib/api/server";
import type { Announcement } from "@/lib/api/types";

export const metadata: Metadata = { title: "Announcements" };

export default async function AdminAnnouncementsPage() {
  await requireAdmin();
  const [items, tax] = await Promise.all([
    pageApi<Announcement[]>("/admin/announcements", {}, "/admin/announcements"),
    pageApi<Taxonomy>("/admin/taxonomy", {}, "/admin/announcements"),
  ]);
  const exams = tax.exams.map((e) => e.code);
  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Announcements"
        description="Post test dates and news. Students see them on their dashboard and Announcements page, for their own test only."
        action={<AnnouncementForm exams={exams} />}
      />
      {items.length === 0 ? (
        <Card>
          <EmptyState icon={<Megaphone className="h-5 w-5" aria-hidden />} title="No announcements yet" description="Post the next HAT or USAT test date to get started." />
        </Card>
      ) : (
        <ul className="space-y-5">
          {items.map((a) => (
            <li key={a.id}>
              <AnnouncementStage className="p-3 sm:p-4">
                <AnnouncementCard a={a} />
              </AnnouncementStage>
              <div className="mt-2 flex flex-wrap items-center gap-2 px-1">
                <Badge tone={a.published ? "success" : "gold"}>{a.published ? "Visible to students" : "Hidden"}</Badge>
                <AnnouncementForm exams={exams} edit={a} />
                <VisibilityButton a={a} />
                <ActionButton path={`/admin/announcements/${a.id}`} method="DELETE" variant="ghost" confirmText={`Delete "${a.title}"? This cannot be undone.`}>
                  Delete
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
