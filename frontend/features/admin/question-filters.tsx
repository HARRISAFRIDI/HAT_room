"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition, type FormEvent } from "react";
import { Search, X } from "lucide-react";

import { Spinner } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";

import type { Taxonomy } from "./types";

/**
 * Question-bank filters. Each change applies straight away (search on Enter),
 * the subject list follows the chosen test, and changing the test clears a
 * subject that does not belong to it.
 */
export function QuestionFilters({ taxonomy, total }: { taxonomy: Taxonomy; total: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(sp.get("q") ?? "");

  const examId = sp.get("exam_id") ?? "";
  const subjectId = sp.get("subject_id") ?? "";
  const status = sp.get("status") ?? "";
  const per = sp.get("per") ?? "25";

  const subjects = useMemo(() => {
    if (!examId) return taxonomy.subjects;
    const catIds = taxonomy.categories.filter((c) => String(c.exam_id) === examId).map((c) => c.id);
    const ids = new Set(taxonomy.blueprints.filter((b) => catIds.includes(b.category_id)).map((b) => b.subject_id));
    return taxonomy.subjects.filter((s) => ids.has(s.id));
  }, [taxonomy, examId]);

  function apply(changes: Record<string, string>) {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page"); // new filter: back to the first page
    const qs = next.toString();
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  }

  function onExam(v: string) {
    const changes: Record<string, string> = { exam_id: v };
    if (v && subjectId) {
      const catIds = taxonomy.categories.filter((c) => String(c.exam_id) === v).map((c) => c.id);
      const keep = taxonomy.blueprints.some((b) => catIds.includes(b.category_id) && String(b.subject_id) === subjectId);
      if (!keep) changes.subject_id = "";
    }
    apply(changes);
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    apply({ q: q.trim() });
  }

  const active = Boolean(examId || subjectId || status || sp.get("q"));

  return (
    <form
      onSubmit={onSearch}
      className="mb-4 grid gap-2 rounded-2xl border border-line/80 bg-surface p-3 shadow-card sm:grid-cols-2 lg:grid-cols-[1fr_1.3fr_1.25fr_2fr_auto]"
      aria-busy={pending}
    >
      <Select value={examId} onChange={(e) => onExam(e.target.value)} aria-label="Test">
        <option value="">All tests</option>
        {taxonomy.exams.map((e) => (
          <option key={e.id} value={e.id}>
            {e.code}
          </option>
        ))}
      </Select>
      <Select value={subjectId} onChange={(e) => apply({ subject_id: e.target.value })} aria-label="Subject">
        <option value="">All subjects</option>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </Select>
      <Select value={status} onChange={(e) => apply({ status: e.target.value })} aria-label="Status">
        <option value="">Draft + published</option>
        <option value="draft">Draft</option>
        <option value="published">Published</option>
        <option value="archived">Archived</option>
      </Select>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
        <Input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search text or ID, then press Enter"
          aria-label="Search questions"
          className="pl-9"
        />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-forest-900 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-forest-800"
        >
          {pending ? <Spinner /> : <Search className="h-4 w-4" aria-hidden />} Search
        </button>
        {active && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              const keep = sp.get("batch");
              startTransition(() => router.push(keep ? `${pathname}?batch=${encodeURIComponent(keep)}` : pathname));
            }}
            className="inline-flex h-11 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-muted hover:bg-sage-100 hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden /> Clear
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2 lg:col-span-5">
        <p className="tabular text-xs text-muted" role="status">
          {pending ? "Loading…" : `${total} question${total === 1 ? "" : "s"} match${total === 1 ? "es" : ""}`}
          {status === "archived" && " · showing archived questions only"}
        </p>
        <label className="flex items-center gap-2 text-xs font-semibold text-muted">
          Per page
          <select
            value={per}
            onChange={(e) => apply({ per: e.target.value === "25" ? "" : e.target.value })}
            className="h-8 cursor-pointer rounded-md border border-line-strong bg-surface px-2 text-xs text-ink"
          >
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
          </select>
        </label>
      </div>
    </form>
  );
}
