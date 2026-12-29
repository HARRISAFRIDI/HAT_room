"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api/client";
import { OPTIONS, type Option } from "@/lib/api/types";
import { cn } from "@/lib/utils";

type Preview = {
  question_id: number;
  stem: string;
  options: Record<Option, string>;
  correct: Option;
  image_url: string | null;
  explanation: string | null;
  solution: string | null;
};

export type PaperQuestion = Preview & {
  position: number;
  section: string;
  subject: string;
  status: string;
};

type Results = { items: Preview[]; more: boolean };
const field = "mt-1 w-full rounded-lg border border-line-strong bg-white p-2 text-sm font-normal text-slate-900";

function QuestionPreview({ q }: { q: Preview }) {
  return (
    <div className="mt-3 space-y-2 text-sm [overflow-wrap:anywhere]">
      <p className="whitespace-pre-wrap font-semibold">{q.stem}</p>
      {q.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={q.image_url} alt="Question illustration" loading="lazy" className="max-h-72 max-w-full rounded-md" />
      )}
      <div className="grid gap-1.5 sm:grid-cols-2">
        {OPTIONS.map((o) => (
          <p key={o} className={cn("whitespace-pre-wrap rounded px-2 py-1", q.correct === o ? "bg-success-soft font-semibold text-success" : "text-ink-soft")}>
            {o}. {q.options[o]}{q.correct === o && " (correct)"}
          </p>
        ))}
      </div>
      {(q.explanation || q.solution) && (
        <details className="text-ink-soft">
          <summary className="cursor-pointer font-semibold">Explanation and solution</summary>
          <p className="mt-2 whitespace-pre-wrap">{[q.explanation, q.solution].filter(Boolean).join("\n\n")}</p>
        </details>
      )}
    </div>
  );
}

function QuestionActions({ paperId, q, last }: { paperId: number; q: PaperQuestion; last: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"edit" | "replace" | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, transition] = useTransition();
  const [error, setError] = useState("");
  const [results, setResults] = useState<Results | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const path = `/admin/past-papers/${paperId}/questions/${q.position}/${q.question_id}`;
  const busy = loading || refreshing;

  async function search(term: string, next: number) {
    setError("");
    setLoading(true);
    try {
      const data = await api<Results>(`${path}/replacements?q=${encodeURIComponent(term)}&page=${next}`);
      setQuery(term);
      setPage(next);
      setResults(data);
    } catch (e) {
      setResults(null);
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  async function save(body?: Record<string, unknown>) {
    setLoading(true);
    setError("");
    try {
      await api(path, { method: body ? "PUT" : "DELETE", body });
      setMode(null);
      transition(() => router.refresh());
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4 border-t border-line pt-3">
      <div className="flex flex-wrap items-center gap-2">
        {mode ? (
          <Button size="sm" variant="secondary" disabled={busy} onClick={() => { setMode(null); setError(""); }}>Cancel</Button>
        ) : (
          <>
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => { setMode("edit"); setError(""); }}>Edit</Button>
            <Button size="sm" disabled={busy} onClick={() => { setMode("replace"); search("", 1); }}>Replace</Button>
            <Button size="sm" variant="danger" disabled={busy || last} onClick={() => {
              if (window.confirm(`Remove Q${q.position} from this paper and renumber the remaining questions? The question bank and existing attempts will stay unchanged.`)) save();
            }}>Delete</Button>
            {last && <span className="text-xs text-muted">Keep at least one question in this paper.</span>}
          </>
        )}
        {busy && <span role="status" className="text-sm text-muted">Updating…</span>}
      </div>
      {mode === "edit" && (
        <form className="mt-4 grid gap-3 text-sm font-semibold sm:grid-cols-2" onSubmit={(event) => {
          event.preventDefault();
          const body = Object.fromEntries(new FormData(event.currentTarget));
          save({ ...body, image_url: body.image_url || null, explanation: body.explanation || null, solution: body.solution || null });
        }}>
          <label className="sm:col-span-2">Question
            <textarea name="stem" className={field} required maxLength={10000} rows={4} defaultValue={q.stem} />
          </label>
          <label className="sm:col-span-2">Image URL (HTTPS)
            <input name="image_url" className={field} type="url" maxLength={500} defaultValue={q.image_url ?? ""} />
          </label>
          {OPTIONS.map((o) => (
            <label key={o}>Option {o}
              <textarea name={`option_${o.toLowerCase()}`} required maxLength={2000} className={field} defaultValue={q.options[o]} />
            </label>
          ))}
          <label className="sm:col-span-2">Correct answer
            <select name="correct_option" className={field} defaultValue={q.correct}>
              {OPTIONS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label>Explanation<textarea name="explanation" rows={4} maxLength={10000} className={field} defaultValue={q.explanation ?? ""} /></label>
          <label>Solution<textarea name="solution" rows={4} maxLength={20000} className={field} defaultValue={q.solution ?? ""} /></label>
          <div className="sm:col-span-2"><Button type="submit" disabled={busy}>Save for this paper</Button></div>
        </form>
      )}
      {mode === "replace" && (
        <div className="mt-3 space-y-3 rounded-xl bg-slate-50 p-3">
          <p className="text-sm font-semibold">Published {q.subject} questions from the same exam</p>
          <form className="flex items-end gap-2" onSubmit={(e) => {
            e.preventDefault();
            search(String(new FormData(e.currentTarget).get("term")), 1);
          }}>
            <input name="term" aria-label="Search replacement questions" maxLength={200} placeholder="Search question text" className={field} />
            <Button disabled={busy} type="submit">Search</Button>
          </form>
          {results && (
            <>
              {!results.items.length && <p className="text-sm">No matching questions available outside this paper.</p>}
              <div className="max-h-[55vh] space-y-3 overflow-y-auto" key={query + ":" + page}>
                {results.items.map((item) => (
                  <div key={item.question_id} className="rounded-lg border border-line bg-white p-3">
                    <span className="text-xs text-muted">#{item.question_id}</span>
                    <QuestionPreview q={item} />
                    <Button size="sm" className="mt-3" disabled={busy} onClick={() => {
                      if (window.confirm(`Replace Q${q.position} with question #${item.question_id} in this paper?`)) save({ replacement_id: item.question_id });
                    }}>Use this question</Button>
                  </div>
                ))}
              </div>
              {(page > 1 || results.more) && (
                <div className="flex items-center gap-3 text-sm">
                  <Button size="sm" variant="secondary" disabled={busy || page === 1} onClick={() => search(query, page - 1)}>Previous</Button>
                  Page {page}
                  <Button size="sm" variant="secondary" disabled={busy || !results.more} onClick={() => search(query, page + 1)}>Next</Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
    </div>
  );
}

export function PaperQuestions({ paperId, questions }: { paperId: number; questions: PaperQuestion[] }) {
  const [subject, setSubject] = useState("");
  const [search, setSearch] = useState("");
  const subjects = [...new Set(questions.map((q) => q.subject))];
  const active = subjects.includes(subject) ? subject : "";
  const term = search.trim().toLowerCase();
  const visible = questions.filter((q) => (!active || q.subject === active) &&
    (!term || q.stem.toLowerCase().includes(term) || String(q.position) === term));
  return (
    <section>
      <p className="mb-3 text-sm text-muted">Changes apply only to this paper for future attempts. The question bank and existing attempts stay unchanged.</p>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select aria-label="Filter by subject" className={cn(field, "mt-0 sm:w-auto")} value={active} onChange={(e) => setSubject(e.target.value)}>
          <option value="">All subjects</option>
          {subjects.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input type="search" aria-label="Search this paper" placeholder="Search text or question number" className={cn(field, "mt-0 sm:max-w-xs")}
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <span className="text-sm text-muted">{visible.length} of {questions.length} questions</span>
      </div>
      <ol className="space-y-3">
        {visible.map((q) => (
          <li key={`${q.position}-${q.question_id}`}>
            <Card className="p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded bg-forest-900 px-2 py-1 text-white">Q{q.position}</span>
                <span>{q.section} · {q.subject}</span>
                <span className="text-muted">#{q.question_id}</span>
                {q.status !== "published" && <Badge tone={q.status === "archived" ? "danger" : "neutral"}>{q.status === "draft" ? "paper only" : q.status}</Badge>}
              </div>
              <QuestionPreview q={q} />
              <QuestionActions paperId={paperId} q={q} last={questions.length === 1} />
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}
