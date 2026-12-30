import { PageHeader } from "@/components/shared/page-header";
import { AISettings, type Config } from "@/features/ai/settings";
import { pageApi, requireAdmin } from "@/lib/api/server";

export default async function AIPage() {
  const admin = await requireAdmin();
  const config = await pageApi<Config>("/admin/ai");
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title="AI settings" description="Manage student access to HatBot Assistant." />
      <AISettings initial={config} superAdmin={admin.is_super_admin} />
    </div>
  );
}
