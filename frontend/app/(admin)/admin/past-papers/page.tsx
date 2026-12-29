import Link from "next/link";
import { ScrollText, Upload } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { LinkButton } from "@/components/ui/button";
import { ActionButton } from "@/features/admin/action-button";
import { examColor } from "@/features/admin/student-meta";
import type { Taxonomy } from "@/features/admin/types";
import { pageApi } from "@/lib/api/server";
import { cn, formatClock, formatDate, formatDay } from "@/lib/utils";

export const metadata = { title: "Past papers" };

interface PaperRow {
  id: number;
  exam: string;
  category_code: string;
  title: string;
  year: number | null;
  held_on: string | null;
  held_time: string | null;
  status: string;
  duration_min: number;
  question_count: number;
  created_at: string;
}

export default async function AdminPastPapers({ searchParams }: {
  searchParams: Promise<{ exam?: string; category?: string }>;
}) {
  const [params, taxonomy, all] = await Promise.all([
    searchParams,
    pageApi<Taxonomy>("/admin/taxonomy", {}, "/admin/past-papers"),
    pageApi<PaperRow[]>("/admin/mock-tests?kind=past_paper", {}, "/admin/past-papers"),
  ]);
  const exam = taxonomy.exams.find((e) => e.code === params.exam);
  const categories = taxonomy.categories.filter((c) => !exam || c.exam_id === exam.id);
  const category = categories.find((c) => c.code === params.category);
  const papers = all.filter((p) => (!exam || p.exam === exam.code) && (!category || p.category_code === category.code));
  const filter = (active: boolean) => cn("rounded-lg border px-3 py-1.5 text-sm font-semibold",
    active ? "border-forest-900 bg-forest-900 text-white" : "border-line bg-white text-ink-soft hover:bg-sage-100");
  const live = papers.filter((p) => p.status === "published").length;
  return (
    <>
      <PageHeader
        eyebrow="Content"
        title="Past papers"
        description="Choose a test and category, then open a paper to review its questions and answers."
        action={
          <LinkButton href="/admin/import?purpose=past_paper">
            <Upload className="h-4 w-4" aria-hidden /> Upload past paper
          </LinkButton>
        }
      />
      <nav aria-label="Filter past papers" className="mb-5 space-y-3">
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/past-papers" className={filter(!exam)}>All tests</Link>
          {taxonomy.exams.map((e) => (
            <Link key={e.id} href={`?exam=${encodeURIComponent(e.code)}`} className={filter(exam?.id === e.id)}>{e.code}</Link>
          ))}
        </div>
        {exam && (
          <div className="flex flex-wrap gap-2">
            <Link href={`?exam=${encodeURIComponent(exam.code)}`} className={filter(!category)}>All categories</Link>
            {categories.map((c) => (
              <Link key={c.id} href={{ pathname: "/admin/past-papers", query: { exam: exam.code, category: c.code } }}
                className={filter(c.id === category?.id)}>
                {c.name.includes(c.code) ? c.name : `${c.code} · ${c.name}`}
              </Link>
            ))}
          </div>
        )}
      </nav>
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">{live} published</span>
        <span className="rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700">{papers.length - live} draft</span>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        {papers.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-amber-50 text-amber-600">
              <ScrollText className="h-6 w-6" aria-hidden />
            </span>
            <p className="mt-3 font-semibold text-slate-900">No past papers for this selection</p>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Upload a paper as PDF, Word or TXT. Choose its test and category; subjects are detected from its section headings.
            </p>
            <LinkButton href="/admin/import?purpose=past_paper" size="sm" className="mt-4">
              Upload a paper
            </LinkButton>
          </div>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-50 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Paper</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3 text-right">MCQs</th>
                  <th className="px-3 py-3 text-right">Minutes</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {papers.map((p) => (
                  <tr key={p.id} className="h-[52px] hover:bg-slate-50">
                    <td className="px-5 py-2.5">
                      <Link href={`/admin/mocks/${p.id}`} className="font-semibold text-slate-900 hover:text-blue-700 hover:underline">
                        {p.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {p.held_on ? `Held ${formatDay(p.held_on)}${p.held_time ? `, ${formatClock(p.held_time)}` : ""} · ` : p.year ? `${p.year} · ` : ""}
                        added {formatDate(p.created_at)}
                      </p>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        <span className="h-2 w-2 rounded-full" style={{ background: examColor(p.exam) }} aria-hidden />
                        {p.category_code}
                      </span>
                    </td>
                    <td className="tabular px-3 py-2.5 text-right font-semibold">{p.question_count}</td>
                    <td className="tabular px-3 py-2.5 text-right">{p.duration_min}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          p.status === "published" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600",
                        )}
                      >
                        <span className={cn("h-1.5 w-1.5 rounded-full", p.status === "published" ? "bg-emerald-500" : "bg-slate-400")} aria-hidden />
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-2.5">
                      <div className="flex justify-end gap-2">
                        <LinkButton href={`/admin/mocks/${p.id}`} size="sm" variant="secondary">Review questions</LinkButton>
                        {p.status === "published" ? (
                          <ActionButton path={`/admin/mock-tests/${p.id}`} method="PATCH" body={{ status: "draft" }}>
                            Unpublish
                          </ActionButton>
                        ) : (
                          <ActionButton path={`/admin/mock-tests/${p.id}`} method="PATCH" body={{ status: "published" }} variant="primary">
                            Publish
                          </ActionButton>
                        )}
                        <ActionButton
                          path={`/admin/mock-tests/${p.id}`}
                          method="DELETE"
                          variant="danger"
                          confirmText="Delete this past paper? (It is archived if students already solved it.)"
                        >
                          Delete
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
