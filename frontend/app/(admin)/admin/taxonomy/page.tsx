import { BookMarked, FileText, GitBranch, Layers } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { ActionButton } from "@/features/admin/action-button";
import { TopicManager } from "@/features/admin/forms";
import { StructureTree } from "@/features/admin/structure-tree";
import type { Taxonomy } from "@/features/admin/types";
import { pageApi } from "@/lib/api/server";
import { cn } from "@/lib/utils";

const fmt = (n: number) => n.toLocaleString("en-US");

export default async function TaxonomyPage() {
  const t = await pageApi<Taxonomy>("/admin/taxonomy", {}, "/admin/taxonomy");
  const bank = new Map<number, number>();
  for (const b of t.counts?.bank ?? []) bank.set(b.subject_id, (bank.get(b.subject_id) ?? 0) + b.n);

  const tiles = [
    { label: "Tests", value: t.exams.length, sub: t.exams.map((e) => e.code).join(" · "), icon: GitBranch, tone: "bg-blue-50 text-blue-600", bar: "bg-blue-500" },
    { label: "Categories", value: t.categories.length, sub: `${t.categories.filter((c) => c.is_active).length} shown to students`, icon: Layers, tone: "bg-orange-50 text-orange-600", bar: "bg-orange-500" },
    { label: "Subjects", value: t.subjects.length, sub: `${t.topics.filter((x) => x.is_active).length} active topics`, icon: BookMarked, tone: "bg-teal-50 text-teal-600", bar: "bg-teal-500" },
    { label: "Published MCQs", value: [...bank.values()].reduce((a, n) => a + n, 0), sub: "across every test", icon: FileText, tone: "bg-indigo-50 text-indigo-600", bar: "bg-indigo-500" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Structure"
        title="HEC tests tree"
        description="Every test branches into its categories, and each category into sections and subjects. Select a test to edit it, or add a new test. Changes apply to new attempts within about a minute."
      />

      <section className="stagger mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Structure totals">
        {tiles.map(({ label, value, sub, icon: Icon, tone, bar }) => (
          <div key={label} className="lift relative overflow-hidden rounded-2xl border border-line/80 bg-surface p-4 shadow-card">
            <span className={cn("absolute inset-x-0 top-0 h-[3px]", bar)} aria-hidden />
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-semibold text-muted">{label}</p>
              <span className={cn("grid h-8 w-8 place-items-center rounded-lg", tone)}>
                <Icon className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <p className="tabular mt-1 text-[28px] font-bold leading-9 tracking-tight text-ink">{fmt(value)}</p>
            <p className="truncate text-xs text-muted">{sub}</p>
          </div>
        ))}
      </section>

      <StructureTree t={t} />

      <h2 className="mb-1 mt-10 text-lg font-extrabold">Subjects &amp; topics</h2>
      <p className="mb-4 text-sm text-muted">Topics tag questions inside a subject. Hidden topics stay on old questions but cannot be picked.</p>
      <div className="stagger grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {t.subjects.map((s) => {
          const topics = t.topics.filter((tp) => tp.subject_id === s.id);
          return (
            <Card key={s.id} className="lift">
              <CardHeader
                title={s.name}
                description={`${topics.filter((x) => x.is_active).length} active topics`}
                action={<span className="tabular rounded-full bg-paper px-2.5 py-0.5 text-xs font-semibold text-ink-soft">{fmt(bank.get(s.id) ?? 0)} MCQs</span>}
              />
              <div className="p-4">
                <TopicManager subjectId={s.id}>
                  <ul className="flex flex-wrap gap-1.5">
                    {topics.map((tp) => (
                      <li key={tp.id} className="flex items-center gap-1 rounded-full border border-line bg-paper py-0.5 pl-2.5 pr-0.5 text-xs">
                        <span className={tp.is_active ? "" : "text-muted line-through"}>{tp.name}</span>
                        <ActionButton path={`/admin/topics/${tp.id}`} method="PATCH" body={{ is_active: !tp.is_active }} variant="ghost" size="sm">
                          <span className="text-[11px]">{tp.is_active ? "Hide" : "Show"}</span>
                        </ActionButton>
                      </li>
                    ))}
                  </ul>
                </TopicManager>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
