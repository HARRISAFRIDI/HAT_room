"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Select } from "@/components/ui/form";
import { cn } from "@/lib/utils";

import { Donut } from "./charts";
import { OTHER, SERIES, foldSlices } from "./student-meta";
import type { Taxonomy } from "./types";

export interface BankStatusRow {
  exam_id: number;
  subject_id: number;
  published: number;
  draft: number;
  archived: number;
}

const STATUSES = [
  { key: "published", label: "Published", color: "#15803d" },
  { key: "draft", label: "Drafts", color: "#f2a600" },
  { key: "archived", label: "Archived", color: "#94a3b8" },
] as const;

// Subjects skip the amber and green hues, which mean "draft" and "published" here.
const SUBJECT_HUES = SERIES.filter((_, i) => i !== 3 && i !== 5);

const fmt = (n: number) => n.toLocaleString("en-US");

/**
 * One colour per subject on every category's chart: each subject takes the first hue not
 * used by a subject it shares a category with, so slices never clash and never repaint.
 */
function subjectColors(blueprints: Taxonomy["blueprints"], subjects: Taxonomy["subjects"]) {
  const byCategory = new Map<number, number[]>();
  for (const b of blueprints) byCategory.set(b.category_id, [...(byCategory.get(b.category_id) ?? []), b.subject_id]);
  const colors = new Map<number, string>();
  for (const s of subjects) {
    const used = new Set<string | undefined>();
    for (const ids of byCategory.values()) if (ids.includes(s.id)) ids.forEach((id) => used.add(colors.get(id)));
    colors.set(s.id, SUBJECT_HUES.find((c) => !used.has(c)) ?? OTHER);
  }
  return colors;
}

/** Overview: pick a test and a category, see its MCQs by subject and by status. */
export function McqBreakdown({
  exams,
  categories,
  subjects,
  blueprints,
  rows,
}: Pick<Taxonomy, "exams" | "categories" | "subjects" | "blueprints"> & { rows: BankStatusRow[] }) {
  const active = categories.filter((c) => c.is_active);
  const [examId, setExamId] = useState(exams[0]?.id);
  const [categoryId, setCategoryId] = useState<number | null>(null);

  const options = active.filter((c) => c.exam_id === examId);
  const category = options.find((c) => c.id === categoryId) ?? options[0];
  const colors = useMemo(() => subjectColors(blueprints, subjects), [blueprints, subjects]);

  const list = blueprints
    .filter((b) => b.category_id === category?.id)
    .map((b) => {
      const r = rows.find((x) => x.exam_id === examId && x.subject_id === b.subject_id);
      return {
        id: b.subject_id,
        name: subjects.find((s) => s.id === b.subject_id)?.name ?? "Unknown subject",
        color: colors.get(b.subject_id) ?? OTHER,
        perMock: b.mcq_count,
        published: r?.published ?? 0,
        draft: r?.draft ?? 0,
        archived: r?.archived ?? 0,
      };
    })
    .sort((a, b) => a.published - b.published || a.name.localeCompare(b.name));

  const sum = (k: (typeof STATUSES)[number]["key"]) => list.reduce((a, s) => a + s[k], 0);
  const bySubject = foldSlices(list.map((s) => ({ label: s.name, value: s.published, color: s.color })));
  const byStatus = STATUSES.map((s) => ({ label: s.label, value: sum(s.key), color: s.color }));
  const total = byStatus.reduce((a, s) => a + s.value, 0);

  return (
    <section
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
      aria-labelledby="mcq-breakdown"
    >
      <header className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id="mcq-breakdown" className="text-base font-semibold text-slate-900">MCQs by test type</h2>
          <p className="text-sm text-slate-500">Choose a test and a category to see its MCQs by subject</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex rounded-lg bg-slate-100 p-1" role="group" aria-label="Test">
            {exams.map((e) => (
              <button
                key={e.id}
                type="button"
                aria-pressed={e.id === examId}
                onClick={() => {
                  setExamId(e.id);
                  setCategoryId(null);
                }}
                className={cn(
                  "h-9 flex-1 rounded-md px-4 text-sm font-semibold transition-colors",
                  e.id === examId ? "bg-white text-blue-700 shadow-sm" : "text-slate-600 hover:text-slate-900",
                )}
              >
                {e.code}
              </button>
            ))}
          </div>
          <Select
            value={category?.id ?? ""}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            aria-label="Category"
            disabled={!options.length}
            className="sm:w-64"
          >
            {options.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </div>
      </header>

      {!list.length || !category ? (
        <p className="px-5 py-12 text-center text-sm text-slate-500">
          {category ? "This category has no subjects yet." : "This test has no categories yet."}
        </p>
      ) : (
        <>
          <p className="sr-only" role="status">
            {category.name}: {fmt(sum("published"))} published, {fmt(sum("draft"))} drafts, {fmt(sum("archived"))} archived
          </p>
          {/* Keyed so the rings redraw, and drop their hover state, for each category. */}
          <div key={category.id} className="grid divide-y divide-slate-100 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <div className="px-5 py-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-900">Published MCQs by subject</h3>
              {bySubject.length ? (
                <Donut data={bySubject} centerLabel="published" />
              ) : (
                <p className="py-10 text-center text-sm text-slate-500">Nothing published yet</p>
              )}
            </div>
            <div className="px-5 py-5">
              <h3 className="mb-4 text-sm font-semibold text-slate-900">Published, drafts and archived</h3>
              {total ? (
                <Donut data={byStatus} centerLabel="MCQs in all" />
              ) : (
                <p className="py-10 text-center text-sm text-slate-500">No MCQs yet</p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 px-5 py-5">
            <h3 className="text-sm font-semibold text-slate-900">Each subject in {category.code}</h3>
            <p className="text-sm text-slate-500">
              Fewest published first. A subject used in several {exams.find((e) => e.id === examId)?.code} categories shares the same MCQs.
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((s) => (
                <SubjectCard key={s.id} subject={s} examId={examId} />
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}

function SubjectCard({
  subject: s,
  examId,
}: {
  subject: { id: number; name: string; color: string; perMock: number; published: number; draft: number; archived: number };
  examId: number;
}) {
  const parts = STATUSES.filter((st) => s[st.key] > 0);
  return (
    <li className="rounded-xl border border-slate-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 font-semibold text-slate-900">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden />
          <span className="min-w-0">{s.name}</span>
        </p>
        <span className="tabular shrink-0 text-xs text-slate-500">{s.perMock} per mock</span>
      </div>
      <div className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full bg-slate-100" aria-hidden>
        {parts.map((st) => (
          <span key={st.key} style={{ flexGrow: s[st.key], flexBasis: 0, minWidth: 4, background: st.color }} />
        ))}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-1">
        {STATUSES.map((st) => (
          <div key={st.key} className="flex min-w-0 flex-col">
            <dt className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: st.color }} aria-hidden />
              {st.label}
            </dt>
            <dd>
              <Link
                href={`/admin/questions?exam_id=${examId}&subject_id=${s.id}&status=${st.key}`}
                aria-label={`${s.name}: ${fmt(s[st.key])} ${st.label.toLowerCase()}, open the list`}
                className="tabular inline-block py-0.5 text-lg font-bold text-slate-900 hover:text-blue-700 hover:underline"
              >
                {fmt(s[st.key])}
              </Link>
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}
