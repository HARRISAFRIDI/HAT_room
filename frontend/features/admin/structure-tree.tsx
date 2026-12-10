"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import {
  BookMarked,
  ChevronRight,
  Clock,
  FileText,
  Layers,
  Network,
  Pencil,
  Plus,
  ScrollText,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { InlineNumber } from "@/features/admin/forms";
import { examColor } from "@/features/admin/student-meta";
import type { Taxonomy } from "@/features/admin/types";
import { api, errorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

type Exam = Taxonomy["exams"][number];
type Category = Taxonomy["categories"][number];
type Section = Taxonomy["sections"][number];

const fmt = (n: number) => n.toLocaleString("en-US");

/** One admin call, then refresh the server data. Returns the response, or null on error. */
function useCall() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function call<T = unknown>(path: string, method: "POST" | "PATCH" | "DELETE", body?: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const r = await api<T>(path, { method, body: body as never });
      router.refresh();
      return r ?? ({} as T);
    } catch (e) {
      setError(errorMessage(e));
      return null;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, call, setError };
}

function ErrorLine({ error }: { error: string | null }) {
  return error ? (
    <p role="alert" className="text-xs font-medium text-danger">
      {error}
    </p>
  ) : null;
}

/* ------------------------------------------------------------------ the tree */

export function StructureTree({ t }: { t: Taxonomy }) {
  const [activeKey, setActiveKey] = useState<string>(t.exams[0]?.code ?? "new");
  const counts = t.counts ?? { categories: {}, bank: [] };
  const bank = new Map(counts.bank.map((b) => [`${b.exam_id}|${b.subject_id}`, b.n]));

  const examStats = (e: Exam) => {
    const cats = t.categories.filter((c) => c.exam_id === e.id);
    const per = cats.map((c) => counts.categories[String(c.id)] ?? {});
    return {
      categories: cats.length,
      students: per.reduce((a, c) => a + (c.students ?? 0), 0),
      papers: per.reduce((a, c) => a + (c.past_papers ?? 0), 0),
      mcqs: counts.bank.filter((b) => b.exam_id === e.id).reduce((a, b) => a + b.n, 0),
    };
  };

  const active = t.exams.find((e) => e.code === activeKey);

  return (
    <div className="space-y-6">
      {/* Root and its branches */}
      <section aria-label="HEC tests" className="overflow-x-auto rounded-2xl border border-line/80 bg-surface px-4 pb-6 pt-6 shadow-card">
        <div className="org mx-auto w-max min-w-full">
          <div className="flex justify-center">
            <div className="org-root viz-rise relative flex items-center gap-3 rounded-2xl bg-gradient-to-br from-forest-950 to-forest-800 px-5 py-3 text-white shadow-lg">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25">
                <Network className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-200">Root</p>
                <p className="text-lg font-extrabold leading-tight">HEC Tests</p>
              </div>
              <span className="ml-2 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold ring-1 ring-white/20">
                {t.exams.length} {t.exams.length === 1 ? "test" : "tests"}
              </span>
            </div>
          </div>
          <ul className="org-children" role="tablist" aria-label="Tests">
            {t.exams.map((e, i) => {
              const s = examStats(e);
              const color = examColor(e.code);
              const on = activeKey === e.code;
              return (
                <li key={e.id} style={{ "--tree": color, animationDelay: `${120 + i * 90}ms` } as CSSProperties} className="viz-rise">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActiveKey(e.code)}
                    className={cn(
                      "group relative w-48 overflow-hidden rounded-2xl border bg-surface p-4 text-left shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600",
                      on ? "border-transparent ring-2" : "border-line",
                    )}
                    style={on ? ({ "--tw-ring-color": color } as CSSProperties) : undefined}
                  >
                    <span className="absolute inset-x-0 top-0 h-1" style={{ background: color }} aria-hidden />
                    <span
                      className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-[0.08] transition-transform duration-500 group-hover:scale-125"
                      style={{ background: color }}
                      aria-hidden
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-2xl font-extrabold tracking-tight" style={{ color }}>
                        {e.code}
                      </span>
                      <span className="rounded-full bg-paper px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
                        {s.categories} {s.categories === 1 ? "category" : "categories"}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 min-h-10 text-sm font-medium text-ink-soft">{e.name}</p>
                    <dl className="mt-3 grid grid-cols-3 gap-1 border-t border-line pt-3 text-center">
                      <Mini label="Students" value={s.students} />
                      <Mini label="Papers" value={s.papers} />
                      <Mini label="MCQs" value={s.mcqs} />
                    </dl>
                  </button>
                </li>
              );
            })}
            <li style={{ "--tree": "#a3acb9", animationDelay: `${120 + t.exams.length * 90}ms` } as CSSProperties} className="viz-rise">
              <button
                type="button"
                role="tab"
                aria-selected={activeKey === "new"}
                onClick={() => setActiveKey("new")}
                className={cn(
                  "group grid h-full min-h-[172px] w-36 place-items-center rounded-2xl border-2 border-dashed p-4 text-center transition-[transform,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-forest-600 hover:bg-forest-50",
                  activeKey === "new" ? "border-forest-600 bg-forest-50" : "border-line-strong",
                )}
              >
                <span>
                  <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-forest-900 text-white transition-transform duration-300 group-hover:rotate-90">
                    <Plus className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="mt-2 block font-bold text-forest-950">Add a test</span>
                  <span className="mt-0.5 block text-xs text-muted">A new branch next to {t.exams.map((e) => e.code).join(" and ")}</span>
                </span>
              </button>
            </li>
          </ul>
        </div>
      </section>

      {!active ? (
        <NewExamForm onCreated={(code) => setActiveKey(code)} />
      ) : (
        <ExamBranch key={active.id} t={t} exam={active} bank={bank} counts={counts.categories} />
      )}
    </div>
  );
}

function Mini({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="tabular text-sm font-bold text-ink">{fmt(value)}</dd>
    </div>
  );
}

/* ------------------------------------------------------------------ one test's branch */

function ExamBranch({
  t,
  exam,
  bank,
  counts,
}: {
  t: Taxonomy;
  exam: Exam;
  bank: Map<string, number>;
  counts: NonNullable<Taxonomy["counts"]>["categories"];
}) {
  const color = examColor(exam.code);
  const cats = t.categories.filter((c) => c.exam_id === exam.id);
  const sections = t.sections.filter((s) => s.exam_id === exam.id);
  const hasEssay = sections.some((s) => s.kind === "essay");
  const [panel, setPanel] = useState<null | "category" | "section" | "rename">(null);
  const [open, setOpen] = useState<number | null>(cats[0]?.id ?? null);

  return (
    <section
      className="viz-rise overflow-hidden rounded-2xl border border-line/80 bg-surface shadow-card"
      style={{ "--tree": color } as CSSProperties}
      aria-label={`${exam.code} branch`}
    >
      <header className="relative flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <span className="absolute inset-y-0 left-0 w-1" style={{ background: color }} aria-hidden />
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-muted">
            <span className="h-2 w-2 rounded-full" style={{ background: color }} aria-hidden />
            HEC Tests <ChevronRight className="h-3 w-3" aria-hidden /> {exam.code}
          </p>
          <h2 className="mt-0.5 text-lg font-extrabold text-forest-950">{exam.name}</h2>
          <p className="text-sm text-muted">
            {cats.length} {cats.length === 1 ? "category" : "categories"} · {sections.length}{" "}
            {sections.length === 1 ? "section" : "sections"}
            {hasEssay ? " (with essay)" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <PanelButton on={panel === "category"} onClick={() => setPanel(panel === "category" ? null : "category")} icon={<Plus className="h-4 w-4" />}>
            Category
          </PanelButton>
          <PanelButton on={panel === "section"} onClick={() => setPanel(panel === "section" ? null : "section")} icon={<Layers className="h-4 w-4" />}>
            Section
          </PanelButton>
          <PanelButton on={panel === "rename"} onClick={() => setPanel(panel === "rename" ? null : "rename")} icon={<Pencil className="h-4 w-4" />}>
            Edit test
          </PanelButton>
        </div>
      </header>

      {panel && (
        <div className="viz-pop border-b border-line bg-paper/60 px-5 py-4">
          {panel === "category" && <NewCategoryForm exam={exam} hasEssay={hasEssay} onDone={() => setPanel(null)} />}
          {panel === "section" && <NewSectionForm exam={exam} sections={sections} onDone={() => setPanel(null)} />}
          {panel === "rename" && <EditExamForm exam={exam} onDone={() => setPanel(null)} />}
        </div>
      )}

      <div className="px-5 py-5">
        {cats.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-line-strong px-6 py-10 text-center">
            <p className="font-bold text-forest-950">No categories yet</p>
            <p className="mt-1 text-sm text-muted">
              {sections.length === 0
                ? "Start with a section (for example Verbal Reasoning), then add a category and give it subjects."
                : "Add a category, then give it subjects and MCQ counts."}
            </p>
            <div className="mt-4 flex justify-center gap-2">
              {sections.length === 0 && (
                <Button size="sm" variant="secondary" onClick={() => setPanel("section")}>
                  <Layers className="h-4 w-4" aria-hidden /> Add section
                </Button>
              )}
              <Button size="sm" onClick={() => setPanel("category")}>
                <Plus className="h-4 w-4" aria-hidden /> Add category
              </Button>
            </div>
          </div>
        ) : (
          <ul className="vtree">
            {cats.map((c, i) => (
              <li key={c.id} className="viz-rise" style={{ animationDelay: `${i * 60}ms` }}>
                <CategoryNode
                  t={t}
                  exam={exam}
                  cat={c}
                  sections={sections}
                  hasEssay={hasEssay}
                  bank={bank}
                  count={counts[String(c.id)] ?? {}}
                  open={open === c.id}
                  onToggle={() => setOpen(open === c.id ? null : c.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function PanelButton({ on, onClick, icon, children }: { on: boolean; onClick: () => void; icon: ReactNode; children: ReactNode }) {
  return (
    <Button type="button" size="sm" variant={on ? "primary" : "secondary"} onClick={onClick} aria-expanded={on}>
      {on ? <X className="h-4 w-4" aria-hidden /> : icon}
      {children}
    </Button>
  );
}

/* ------------------------------------------------------------------ category node */

function CategoryNode({
  t,
  exam,
  cat,
  sections,
  hasEssay,
  bank,
  count,
  open,
  onToggle,
}: {
  t: Taxonomy;
  exam: Exam;
  cat: Category;
  sections: Section[];
  hasEssay: boolean;
  bank: Map<string, number>;
  count: { students?: number; past_papers?: number; mocks?: number };
  open: boolean;
  onToggle: () => void;
}) {
  const bps = t.blueprints.filter((b) => b.category_id === cat.id);
  const total = bps.reduce((a, b) => a + b.mcq_count, 0);
  const used = sections.filter((s) => bps.some((b) => b.section_id === s.id));
  const subjectName = (id: number) => t.subjects.find((s) => s.id === id)?.name ?? `Subject ${id}`;
  const { busy, error, call } = useCall();
  const panelId = `cat-${cat.id}`;

  return (
    <div
      className={cn(
        "rounded-xl border bg-surface transition-[box-shadow,border-color] duration-300",
        open ? "border-[color-mix(in_srgb,var(--tree)_45%,transparent)] shadow-card" : "border-line hover:border-line-strong hover:shadow-card",
        !cat.is_active && "opacity-70",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3 text-left"
      >
        <ChevronRight className={cn("h-4 w-4 shrink-0 text-muted transition-transform duration-300", open && "rotate-90")} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold text-forest-950">{cat.name}</span>
          <span className="text-xs text-muted">
            {cat.code}
            {!cat.is_active && " · hidden from students"}
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-1.5 text-xs">
          <Chip icon={<FileText className="h-3.5 w-3.5" />} strong>
            {total} MCQs
          </Chip>
          <Chip icon={<Clock className="h-3.5 w-3.5" />}>
            {cat.mcq_duration_min} min{cat.essay_duration_min ? ` + ${cat.essay_duration_min} essay` : ""}
          </Chip>
          <Chip icon={<Users className="h-3.5 w-3.5" />}>{fmt(count.students ?? 0)}</Chip>
          <Chip icon={<ScrollText className="h-3.5 w-3.5" />}>{fmt(count.past_papers ?? 0)} papers</Chip>
        </span>
      </button>

      {open && (
        <div id={panelId} className="viz-pop border-t border-line px-4 pb-4 pt-3">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <label className="text-xs font-semibold text-muted">
              MCQ minutes
              <span className="mt-1 block">
                <InlineNumber path={`/admin/categories/${cat.id}`} field="mcq_duration_min" value={cat.mcq_duration_min} label={`${cat.code} MCQ minutes`} />
              </span>
            </label>
            {(hasEssay || cat.essay_duration_min) && (
              <label className="text-xs font-semibold text-muted">
                Essay minutes
                <span className="mt-1 block">
                  <InlineNumber path={`/admin/categories/${cat.id}`} field="essay_duration_min" value={cat.essay_duration_min} max={300} label={`${cat.code} essay minutes`} />
                </span>
              </label>
            )}
            <div className="ml-auto flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                loading={busy}
                onClick={() => void call(`/admin/categories/${cat.id}`, "PATCH", { is_active: !cat.is_active })}
              >
                {cat.is_active ? "Hide from students" : "Show to students"}
              </Button>
            </div>
          </div>
          <ErrorLine error={error} />

          {/* Sections and their subjects */}
          {used.length > 0 ? (
            <ul className="vtree mt-4">
              {used.map((s) => {
                const rows = bps.filter((b) => b.section_id === s.id);
                return (
                  <li key={s.id}>
                    <div className="flex items-center gap-2 py-1.5">
                      <span className="grid h-7 w-7 place-items-center rounded-lg text-white" style={{ background: "var(--tree)" }}>
                        <Layers className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <span className="font-semibold text-ink">{s.name}</span>
                      <span className="tabular text-xs text-muted">{rows.reduce((a, b) => a + b.mcq_count, 0)} MCQs</span>
                    </div>
                    <ul className="vtree vtree-leaf">
                      {rows.map((b) => (
                        <SubjectLeaf
                          key={b.id}
                          id={b.id}
                          name={subjectName(b.subject_id)}
                          count={b.mcq_count}
                          bank={bank.get(`${exam.id}|${b.subject_id}`) ?? 0}
                          label={`${cat.code} ${subjectName(b.subject_id)}`}
                        />
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-lg bg-paper px-3 py-2 text-sm text-muted">No subjects yet. Add the first one below.</p>
          )}

          <AddSubjectForm t={t} cat={cat} sections={sections} taken={new Set(bps.map((b) => b.subject_id))} />
        </div>
      )}
    </div>
  );
}

function Chip({ icon, children, strong }: { icon: ReactNode; children: ReactNode; strong?: boolean }) {
  return (
    <span
      className={cn(
        "tabular inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold",
        strong ? "text-white" : "bg-paper text-ink-soft",
      )}
      style={strong ? { background: "var(--tree)" } : undefined}
    >
      <span aria-hidden>{icon}</span>
      {children}
    </span>
  );
}

function SubjectLeaf({ id, name, count, bank, label }: { id: number; name: string; count: number; bank: number; label: string }) {
  const { busy, error, call } = useCall();
  const short = bank < count;
  return (
    <li className="group">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg py-1 pr-1 transition-colors hover:bg-paper">
        <BookMarked className="h-4 w-4 shrink-0 text-muted" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-sm text-ink">{name}</span>
        <span
          className={cn("tabular rounded-full px-2 py-0.5 text-[11px] font-semibold", short ? "bg-danger-soft text-danger" : "bg-success-soft text-success")}
          title="Published MCQs in the bank"
        >
          {fmt(bank)} in bank
        </span>
        <InlineNumber path={`/admin/blueprints/${id}`} field="mcq_count" value={count} max={200} label={`${label} MCQ count`} />
        <Button
          type="button"
          size="sm"
          variant="ghost"
          loading={busy}
          aria-label={`Remove ${name}`}
          className="text-muted hover:text-danger"
          onClick={() => {
            if (window.confirm(`Remove ${name} from this category's paper? New mocks will no longer include it.`)) {
              void call(`/admin/blueprints/${id}`, "DELETE");
            }
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </Button>
      </div>
      <ErrorLine error={error} />
    </li>
  );
}

/* ------------------------------------------------------------------ forms */

function AddSubjectForm({ t, cat, sections, taken }: { t: Taxonomy; cat: Category; sections: Section[]; taken: Set<number> }) {
  const mcq = sections.filter((s) => s.kind === "mcq");
  const free = t.subjects.filter((s) => !taken.has(s.id));
  const [subject, setSubject] = useState<string>(free[0] ? String(free[0].id) : "new");
  const { busy, error, call, setError } = useCall();

  if (mcq.length === 0) {
    return <p className="mt-3 text-xs text-muted">Add an MCQ section to this test before giving the category subjects.</p>;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    let subjectId = Number(subject);
    if (subject === "new") {
      const name = String(f.get("new_subject") ?? "").trim();
      if (name.length < 2) return setError("Type the new subject's name.");
      const made = await call<{ id: number }>("/admin/subjects", "POST", { name });
      if (!made) return;
      subjectId = made.id;
    }
    const ok = await call("/admin/blueprints", "POST", {
      category_id: cat.id,
      section_id: Number(f.get("section_id")),
      subject_id: subjectId,
      mcq_count: Number(f.get("mcq_count")),
    });
    if (ok) form.reset();
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 rounded-xl border border-dashed border-line-strong p-3">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
        <Plus className="h-3.5 w-3.5" aria-hidden /> Add a subject to {cat.code}
      </p>
      <div className="grid gap-2 sm:grid-cols-[1.2fr_1.2fr_90px_auto]">
        <Select aria-label="Section" name="section_id" className="h-9 text-sm">
          {mcq.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
        <Select aria-label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-9 text-sm">
          {free.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
          <option value="new">+ New subject…</option>
        </Select>
        <Input aria-label="MCQs" name="mcq_count" type="number" min={1} max={200} defaultValue={10} required className="h-9 text-sm" />
        <Button type="submit" size="sm" loading={busy} className="h-9">
          Add
        </Button>
      </div>
      {subject === "new" && (
        <Input name="new_subject" aria-label="New subject name" placeholder="New subject name, e.g. Logical Reasoning" className="viz-pop mt-2 h-9 text-sm" />
      )}
      <div className="mt-1">
        <ErrorLine error={error} />
      </div>
    </form>
  );
}

function NewCategoryForm({ exam, hasEssay, onDone }: { exam: Exam; hasEssay: boolean; onDone: () => void }) {
  const { busy, error, call } = useCall();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const essay = String(f.get("essay_duration_min") ?? "");
    const ok = await call("/admin/categories", "POST", {
      exam_id: exam.id,
      code: String(f.get("code")).trim().toUpperCase(),
      name: f.get("name"),
      mcq_duration_min: Number(f.get("mcq_duration_min")),
      essay_duration_min: essay ? Number(essay) : null,
    });
    if (ok) onDone();
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="font-bold text-forest-950">New {exam.code} category</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Code" htmlFor="cat-code" hint={`e.g. ${exam.code}-NEW`}>
          <Input id="cat-code" name="code" required pattern="[A-Za-z][A-Za-z0-9\-]{1,23}" defaultValue={`${exam.code}-`} />
        </Field>
        <Field label="Name" htmlFor="cat-name">
          <Input id="cat-name" name="name" required minLength={2} placeholder="e.g. Pre-Engineering" />
        </Field>
        <Field label="MCQ minutes" htmlFor="cat-min">
          <Input id="cat-min" name="mcq_duration_min" type="number" min={1} max={600} defaultValue={exam.code === "HAT" ? 120 : 100} required />
        </Field>
        <Field label={hasEssay ? "Essay minutes" : "Essay minutes (optional)"} htmlFor="cat-essay">
          <Input id="cat-essay" name="essay_duration_min" type="number" min={1} max={300} defaultValue={hasEssay ? 40 : undefined} />
        </Field>
      </div>
      <ErrorLine error={error} />
      <Button type="submit" size="sm" loading={busy}>
        Create category
      </Button>
    </form>
  );
}

function NewSectionForm({ exam, sections, onDone }: { exam: Exam; sections: Section[]; onDone: () => void }) {
  const { busy, error, call } = useCall();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const ok = await call("/admin/sections", "POST", { exam_id: exam.id, name: f.get("name"), kind: f.get("kind") });
    if (ok) onDone();
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-bold text-forest-950">New {exam.code} section</p>
        {sections.length > 0 && <p className="text-xs text-muted">Now: {sections.map((s) => s.name).join(" · ")}</p>}
      </div>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <Field label="Name" htmlFor="sec-name">
          <Input id="sec-name" name="name" required minLength={2} placeholder="e.g. Analytical Reasoning" />
        </Field>
        <Field label="Kind" htmlFor="sec-kind">
          <Select id="sec-kind" name="kind" defaultValue="mcq">
            <option value="mcq">MCQs</option>
            <option value="essay">Essay</option>
          </Select>
        </Field>
      </div>
      <SectionRenames sections={sections} />
      <ErrorLine error={error} />
      <Button type="submit" size="sm" loading={busy}>
        Create section
      </Button>
    </form>
  );
}

/** Rename existing sections in place. */
function SectionRenames({ sections }: { sections: Section[] }) {
  const { busy, error, call } = useCall();
  const [editing, setEditing] = useState<number | null>(null);
  if (!sections.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {sections.map((s) =>
        editing === s.id ? (
          <span key={s.id} className="inline-flex items-center gap-1">
            <Input
              aria-label={`Rename ${s.name}`}
              defaultValue={s.name}
              className="h-8 w-48 text-sm"
              autoFocus
              onKeyDown={async (e) => {
                if (e.key === "Escape") setEditing(null);
                if (e.key === "Enter") {
                  e.preventDefault();
                  const ok = await call(`/admin/sections/${s.id}`, "PATCH", { name: e.currentTarget.value });
                  if (ok) setEditing(null);
                }
              }}
            />
            {busy && <span className="text-xs text-muted">Saving…</span>}
          </span>
        ) : (
          <button
            key={s.id}
            type="button"
            onClick={() => setEditing(s.id)}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-ink-soft transition-colors hover:border-forest-600"
          >
            {s.name} <Pencil className="h-3 w-3" aria-hidden />
          </button>
        ),
      )}
      <ErrorLine error={error} />
    </div>
  );
}

function EditExamForm({ exam, onDone }: { exam: Exam; onDone: () => void }) {
  const { busy, error, call } = useCall();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const ok = await call(`/admin/exams/${exam.id}`, "PATCH", {
      name: f.get("name"),
      description: String(f.get("description") ?? "").trim() || null,
    });
    if (ok) onDone();
  }
  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="font-bold text-forest-950">Edit {exam.code}</p>
      <Field label="Full name" htmlFor="exam-name">
        <Input id="exam-name" name="name" required minLength={2} defaultValue={exam.name} />
      </Field>
      <Field label="Description" htmlFor="exam-desc" hint="Shown to students when they pick a category.">
        <Textarea id="exam-desc" name="description" rows={2} defaultValue={exam.description ?? ""} />
      </Field>
      <ErrorLine error={error} />
      <Button type="submit" size="sm" loading={busy}>
        Save
      </Button>
    </form>
  );
}

function NewExamForm({ onCreated }: { onCreated: (code: string) => void }) {
  const { busy, error, call } = useCall();
  const [done, setDone] = useState<string | null>(null);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const r = await call<{ code: string }>("/admin/exams", "POST", {
      code: String(f.get("code")).trim().toUpperCase(),
      name: f.get("name"),
      description: String(f.get("description") ?? "").trim() || null,
    });
    if (r) {
      setDone(r.code);
      form.reset();
      onCreated(r.code);
    }
  }
  return (
    <section className="viz-rise overflow-hidden rounded-2xl border border-line/80 bg-surface shadow-card">
      <header className="border-b border-line px-5 py-4">
        <h2 className="text-lg font-extrabold text-forest-950">Add a new test</h2>
        <p className="text-sm text-muted">
          It becomes a new branch under HEC Tests. Then open it to add its sections (e.g. Verbal, Quantitative), categories and subjects.
        </p>
      </header>
      <form onSubmit={onSubmit} className="space-y-4 px-5 py-5">
        {done && (
          <p role="status" className="viz-pop rounded-lg bg-success-soft px-3 py-2 text-sm font-medium text-success">
            {done} was added. Opening its branch…
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <Field label="Code" htmlFor="exam-code" hint="Capital letters, e.g. GAT">
            <Input id="exam-code" name="code" required pattern="[A-Za-z][A-Za-z0-9\-]{1,15}" placeholder="GAT" />
          </Field>
          <Field label="Full name" htmlFor="new-exam-name">
            <Input id="new-exam-name" name="name" required minLength={2} placeholder="e.g. Graduate Assessment Test" />
          </Field>
        </div>
        <Field label="Description (optional)" htmlFor="new-exam-desc">
          <Textarea id="new-exam-desc" name="description" rows={2} />
        </Field>
        <ErrorLine error={error} />
        <Button type="submit" loading={busy}>
          <Plus className="h-4 w-4" aria-hidden /> Create test
        </Button>
      </form>
    </section>
  );
}
