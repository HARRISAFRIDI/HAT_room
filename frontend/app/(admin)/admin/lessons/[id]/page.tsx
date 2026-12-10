import { Breadcrumbs, PageHeader } from "@/components/shared/page-header";
import { ActionButton } from "@/features/admin/action-button";
import { LessonEditForm, type AdminLesson } from "@/features/admin/lesson-forms";
import type { Taxonomy } from "@/features/admin/types";
import { LessonBody, type LessonBlock } from "@/features/learn/lesson-body";
import { pageApi } from "@/lib/api/server";

export default async function AdminLessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [lesson, tax] = await Promise.all([
    pageApi<AdminLesson & { body: LessonBlock[] }>(`/admin/lessons/${encodeURIComponent(id)}`, {}, `/admin/lessons/${id}`),
    pageApi<Taxonomy>("/admin/taxonomy", {}, `/admin/lessons/${id}`),
  ]);
  const published = lesson.status === "published";
  return (
    <>
      <Breadcrumbs items={[{ href: "/admin/lessons", label: "Learning lessons" }, { label: lesson.title }]} />
      <PageHeader
        eyebrow={`${lesson.subject ?? "General tips & strategy"} · ${lesson.minutes} min read`}
        title={lesson.title}
        description={lesson.source_name ? `Imported from ${lesson.source_name}` : undefined}
        action={
          <div className="flex flex-wrap gap-2">
            <ActionButton
              path={`/admin/lessons/${lesson.id}`}
              method="PATCH"
              body={{ status: published ? "draft" : "published" }}
              variant={published ? "secondary" : "primary"}
            >
              {published ? "Unpublish" : "Publish"}
            </ActionButton>
            <ActionButton path={`/admin/lessons/${lesson.id}`} method="DELETE" variant="danger" confirmText="Delete this lesson?" redirectTo="/admin/lessons">
              Delete
            </ActionButton>
          </div>
        }
      />
      <div className="stagger grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05)] sm:p-8">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Student preview</p>
          <LessonBody blocks={lesson.body} />
        </article>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] lg:sticky lg:top-6">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Details</h2>
          <LessonEditForm
            lesson={lesson}
            subjects={tax.subjects}
            categories={tax.categories.map((c) => ({
              code: c.code,
              name: c.name,
              exam: tax.exams.find((e) => e.id === c.exam_id)?.code ?? "",
            }))}
          />
          <p className="mt-4 text-xs text-slate-500">To change the lesson text, edit your file and upload it again, then delete this copy.</p>
        </aside>
      </div>
    </>
  );
}
