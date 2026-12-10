import Link from "next/link";
import { BookOpen, Upload } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { LinkButton } from "@/components/ui/button";
import { ActionButton } from "@/features/admin/action-button";
import type { AdminLesson } from "@/features/admin/lesson-forms";
import { pageApi } from "@/lib/api/server";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Learning lessons" };

export default async function AdminLessons() {
  const lessons = await pageApi<AdminLesson[]>("/admin/lessons", {}, "/admin/lessons");
  const drafts = lessons.filter((l) => l.status === "draft");
  const groups = new Map<string, AdminLesson[]>();
  for (const l of lessons) {
    const k = l.subject ?? "General tips & strategy";
    groups.set(k, [...(groups.get(k) ?? []), l]);
  }
  return (
    <>
      <PageHeader
        eyebrow="Content"
        title="Learning lessons"
        description="Lessons students read in Learn: explanations, tips, tricks, definitions and worked examples. Upload DOCX or TXT files from Import."
        action={
          <div className="flex flex-wrap gap-2">
            {drafts.length > 0 && (
              <ActionButton path="/admin/lessons/publish" body={{ ids: drafts.map((d) => d.id) }} variant="secondary" confirmText={`Publish all ${drafts.length} draft lessons?`}>
                Publish {drafts.length} drafts
              </ActionButton>
            )}
            <LinkButton href="/admin/import?purpose=lesson">
              <Upload className="h-4 w-4" aria-hidden /> Upload lesson
            </LinkButton>
          </div>
        }
      />
      {lessons.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600">
            <BookOpen className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-3 font-semibold text-slate-900">No lessons yet</p>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Write a lesson in Word with labels like <b>Tip:</b>, <b>Trick:</b>, <b>Definition:</b> and <b>Example:</b>, then upload it.
          </p>
          <LinkButton href="/admin/import?purpose=lesson" size="sm" className="mt-4">
            Upload the first lesson
          </LinkButton>
        </div>
      ) : (
        <div className="space-y-6">
          {[...groups.entries()].map(([subject, rows]) => (
            <section key={subject} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
              <header className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">{subject}</h2>
                <span className="tabular text-xs font-medium text-slate-500">{rows.length}</span>
              </header>
              <ul className="divide-y divide-slate-100">
                {rows.map((l) => (
                  <li key={l.id} className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50">
                    <div className="min-w-0 flex-1">
                      <Link href={`/admin/lessons/${l.id}`} className="font-semibold text-slate-900 hover:text-blue-700 hover:underline">
                        {l.title}
                      </Link>
                      <p className="truncate text-xs text-slate-500">
                        {l.category_name ?? (l.exam ? `Every ${l.exam} category` : "HAT & USAT")} · {l.minutes} min · {l.blocks} blocks · updated {formatDate(l.updated_at)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        l.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600",
                      )}
                    >
                      <span className={cn("h-1.5 w-1.5 rounded-full", l.status === "published" ? "bg-emerald-500" : "bg-slate-400")} aria-hidden />
                      {l.status}
                    </span>
                    <ActionButton
                      path={`/admin/lessons/${l.id}`}
                      method="PATCH"
                      body={{ status: l.status === "published" ? "draft" : "published" }}
                      variant={l.status === "published" ? "secondary" : "primary"}
                    >
                      {l.status === "published" ? "Unpublish" : "Publish"}
                    </ActionButton>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
