import { PageHeader } from "@/components/shared/page-header";
import { ImportForm, type Purpose } from "@/features/admin/import-form";
import type { Taxonomy } from "@/features/admin/types";
import { pageApi } from "@/lib/api/server";

export const metadata = { title: "Import" };

export default async function ImportPage({ searchParams }: { searchParams: Promise<{ purpose?: string }> }) {
  const [{ purpose }, taxonomy] = await Promise.all([searchParams, pageApi<Taxonomy>("/admin/taxonomy", {}, "/admin/import")]);
  const initial: Purpose = purpose === "past_paper" || purpose === "lesson" ? purpose : "bank";
  return (
    <>
      <PageHeader
        eyebrow="Content"
        title="Import content"
        description="Choose what you are uploading, then the test and category. Subject is optional: HATroom detects it from headings and keywords, and everything is saved as a draft for you to review."
      />
      <ImportForm taxonomy={taxonomy} initialPurpose={initial} />
    </>
  );
}
