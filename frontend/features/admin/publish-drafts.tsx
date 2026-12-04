"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Rocket, Shuffle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

type Mode = "all" | "count" | "percent";

const MODES: { key: Mode; label: string; hint: string }[] = [
  { key: "all", label: "All drafts", hint: "Every draft that matches the filters" },
  { key: "count", label: "Random number", hint: "A random pick of N drafts" },
  { key: "percent", label: "Random %", hint: "A random share of the drafts" },
];

interface Result {
  matched: number;
  updated: number;
  would_publish: number;
}

/**
 * Publishes draft questions in bulk: all of them, N at random or N% at random.
 * Uses the filters currently applied on the page (test, subject, search, batch).
 * Past-paper questions are never included (the server skips them).
 */
export function PublishDrafts() {
  const router = useRouter();
  const sp = useSearchParams();
  const [mode, setMode] = useState<Mode>("count");
  const [count, setCount] = useState("20");
  const [percent, setPercent] = useState("50");
  const [preview, setPreview] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const raw = mode === "count" ? count : mode === "percent" ? percent : "";
  const value = mode === "all" ? null : Number.parseInt(raw, 10);
  const valid = mode === "all" || (Number.isFinite(value) && value! >= 1 && (mode !== "percent" || value! <= 100));

  const filters = {
    exam_id: num(sp.get("exam_id")),
    subject_id: num(sp.get("subject_id")),
    q: sp.get("q") || null,
    batch: sp.get("batch") || null,
  };
  const filterKey = JSON.stringify(filters);

  // Live preview: how many drafts match and how many this choice would publish.
  useEffect(() => {
    if (!valid) return;
    let stale = false;
    const t = setTimeout(async () => {
      try {
        const r = await api<Result>("/admin/questions/publish-drafts", {
          method: "POST",
          body: { mode, value, ...JSON.parse(filterKey), dry_run: true },
        });
        if (!stale) setPreview(r);
      } catch {
        if (!stale) setPreview(null);
      }
    }, 250);
    return () => {
      stale = true;
      clearTimeout(t);
    };
  }, [mode, value, valid, filterKey, done]);

  async function publish() {
    if (!valid || !preview?.would_publish) return;
    const what =
      mode === "all" ? `all ${preview.would_publish} draft questions` : `${preview.would_publish} randomly chosen draft questions`;
    if (!window.confirm(`Publish ${what}? Students will be able to see them.`)) return;
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const r = await api<Result>("/admin/questions/publish-drafts", { method: "POST", body: { mode, value, ...filters } });
      setDone(`Published ${r.updated} question${r.updated === 1 ? "" : "s"}.`);
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const filtered = Boolean(filters.exam_id || filters.subject_id || filters.q || filters.batch);

  return (
    <section className="mb-4 rounded-2xl border border-forest-100 bg-linear-to-br from-forest-50 to-white p-4 shadow-card sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-bold text-forest-950">
            <Rocket className="h-4 w-4 text-forest-900" aria-hidden /> Publish drafts in bulk
          </p>
          <p className="mt-0.5 text-sm text-muted">
            {filtered ? "Uses the filters above." : "Applies to every test and subject. Use the filters above to narrow it down."} Past-paper
            questions are never included.
          </p>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="How many drafts to publish">
            {MODES.map((m) => (
              <button
                key={m.key}
                type="button"
                role="radio"
                aria-checked={mode === m.key}
                title={m.hint}
                onClick={() => setMode(m.key)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition-colors",
                  mode === m.key
                    ? "border-forest-900 bg-forest-900 text-white shadow-sm"
                    : "border-line-strong bg-surface text-ink-soft hover:border-forest-600 hover:text-forest-900",
                )}
              >
                {m.key !== "all" && <Shuffle className="h-3.5 w-3.5" aria-hidden />}
                {m.label}
              </button>
            ))}
            {mode !== "all" && (
              <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-line-strong bg-surface pl-3 text-sm font-semibold text-ink-soft">
                {mode === "count" ? "How many" : "Percent"}
                <input
                  type="number"
                  min={1}
                  max={mode === "percent" ? 100 : undefined}
                  value={mode === "count" ? count : percent}
                  onChange={(e) => (mode === "count" ? setCount(e.target.value) : setPercent(e.target.value))}
                  className="tabular h-full w-20 rounded-r-lg border-l border-line bg-transparent px-2 text-ink focus:outline-none"
                  aria-label={mode === "count" ? "Number of questions" : "Percent of drafts"}
                />
                {mode === "percent" && <span className="pr-2 text-muted">%</span>}
              </label>
            )}
            {mode === "count" &&
              [10, 20, 50, 100].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCount(String(n))}
                  className="tabular h-9 rounded-lg px-2.5 text-sm font-semibold text-forest-900 hover:bg-forest-50"
                >
                  {n}
                </button>
              ))}
            {mode === "percent" &&
              [25, 50, 75].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPercent(String(n))}
                  className="tabular h-9 rounded-lg px-2.5 text-sm font-semibold text-forest-900 hover:bg-forest-50"
                >
                  {n}%
                </button>
              ))}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-start gap-1.5 lg:items-end">
          <p className="tabular text-sm text-ink-soft" role="status">
            {!valid
              ? mode === "percent"
                ? "Enter a percent from 1 to 100."
                : "Enter a number of 1 or more."
              : preview
                ? preview.matched === 0
                  ? "No drafts match."
                  : `Will publish ${preview.would_publish} of ${preview.matched} draft${preview.matched === 1 ? "" : "s"}`
                : "Counting drafts…"}
          </p>
          <Button onClick={publish} loading={busy} disabled={!valid || !preview?.would_publish}>
            <Rocket className="h-4 w-4" aria-hidden />
            Publish {preview?.would_publish ? preview.would_publish : ""}
          </Button>
        </div>
      </div>
      {error && <Alert className="mt-3">{error}</Alert>}
      {done && (
        <Alert tone="success" className="mt-3">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" aria-hidden /> {done}
          </span>
        </Alert>
      )}
    </section>
  );
}

function num(v: string | null) {
  const n = v ? Number.parseInt(v, 10) : NaN;
  return Number.isFinite(n) ? n : null;
}
