import type { Metadata } from "next";
import { MessagesSquare, ShieldBan } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { LinkButton } from "@/components/ui/button";
import { Card, EmptyState } from "@/components/ui/card";
import { ActionButton } from "@/features/admin/action-button";
import { pageApi, requireAdmin } from "@/lib/api/server";
import type { ForumBans } from "@/lib/api/types";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Forum" };

export default async function AdminForumPage() {
  await requireAdmin();
  const data = await pageApi<ForumBans>("/admin/forum/bans", {}, "/admin/forum");

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Forum moderation"
        description="Open any thread in the forum to delete posts, pin or lock it, or block the student who wrote it. Blocked students can read but not post."
        action={
          <LinkButton href="/forum" variant="secondary">
            <MessagesSquare className="h-4 w-4" aria-hidden /> Open the forum
          </LinkButton>
        }
      />

      <Card className="overflow-hidden">
        <div className="border-b border-line px-5 py-4">
          <h2 className="font-bold">Blocked from posting</h2>
        </div>
        {data.bans.length === 0 ? (
          <EmptyState icon={<ShieldBan className="h-6 w-6" aria-hidden />} title="No one is blocked" description="Use Block on a post in the forum to stop a student from posting." />
        ) : (
          <ul className="divide-y divide-line">
            {data.bans.map((b) => (
              <li key={b.user_id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-[#0b1a3a]">{b.name}</p>
                  <p className="text-sm text-muted">{b.email}</p>
                  <p className="mt-1 text-xs text-muted">
                    Blocked {formatDate(b.created_at)}
                    {b.reason ? `: ${b.reason}` : ""}
                  </p>
                </div>
                <ActionButton path={`/admin/forum/bans/${b.user_id}`} method="DELETE" confirmText={`Let ${b.name} post again?`}>
                  Unblock
                </ActionButton>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
