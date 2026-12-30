import { LinkButton } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { AISettings, type Config } from "@/features/ai/settings";
import { pageApi, requireAdmin } from "@/lib/api/server";

export default async function AIPage() {
  const admin = await requireAdmin();
  const config = await pageApi<Config>("/admin/ai");
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="AI settings" description="Manage student access to HatBot Assistant."
        action={<LinkButton href="/admin/ai/messages" variant="secondary">User AI messages</LinkButton>} />
      <AISettings initial={config} superAdmin={admin.is_super_admin} />
    </div>
  );
}
