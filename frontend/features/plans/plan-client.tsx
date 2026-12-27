"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarDays, Check, Clock3, Play, Rocket, Timer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { Input } from "@/components/ui/form";
import { api, errorMessage } from "@/lib/api/client";
import type { PlanTask } from "@/lib/api/types";
import { HUES } from "@/lib/palette";
import { cn } from "@/lib/utils";

import { TASK_LOOK } from "./task-look";

/** One task: start/resume its session, or tick it done. */
export function TaskRow({ task, compact = false }: { task: PlanTask; compact?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"start" | "done" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const look = TASK_LOOK[task.kind];

  async function start() {
    setBusy("start");
    setError(null);
    try {
      const r = await api<{ href: string }>(`/study-plans/tasks/${task.id}/start`, { method: "POST" });
      router.push(r.href);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(null);
    }
  }

  async function toggle() {
    setBusy("done");
    setError(null);
    try {
      await api(`/study-plans/tasks/${task.id}/done`, { method: "PUT", body: { done: !task.done } });
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={cn("flex items-center gap-3 rounded-2xl border px-3 py-3 sm:px-4", task.done ? "border-emerald-100 bg-emerald-50/50" : "border-line bg-surface")}>
      <button
        type="button"
        onClick={toggle}
        disabled={busy !== null}
        aria-pressed={task.done}
        aria-label={`Mark ${task.title} as ${task.done ? "not done" : "done"}`}
        className={cn(
          "grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors",
          task.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-line-strong hover:border-emerald-400",
        )}
      >
        {task.done && <Check className="h-3.5 w-3.5" aria-hidden />}
      </button>
      {!compact && (
        <span className={cn("hidden h-9 w-9 shrink-0 place-items-center rounded-xl sm:grid", look.hue.tile)}>
          <look.icon className="h-4 w-4" aria-hidden />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm font-semibold [overflow-wrap:anywhere]", task.done ? "text-muted line-through" : "text-forest-950")}>{task.title}</p>
        <p className="text-xs text-muted">
          About {task.minutes} min{task.in_progress ? " · in progress" : ""}
        </p>
        {error && <p className="mt-1 text-xs text-danger">{error}</p>}
      </div>
      {!task.done && (
        <Button size="sm" variant={task.in_progress ? "gold" : "primary"} onClick={start} loading={busy === "start"} disabled={busy !== null}>
          <Play className="h-3.5 w-3.5" aria-hidden /> {task.in_progress ? "Resume" : "Start"}
        </Button>
      )}
    </div>
  );
}

const MINUTES = [30, 60, 90, 120];

export function PlanChooser({ hasPlan = false }: { hasPlan?: boolean }) {
  const router = useRouter();
  const [kind, setKind] = useState<"30" | "14" | "custom">("30");
  const [minutes, setMinutes] = useState(60);
  const [examDate, setExamDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    if (hasPlan && !window.confirm("Replace your current plan? Your finished sessions stay in your history.")) return;
    setBusy(true);
    setError(null);
    try {
      await api("/study-plans", {
        method: "POST",
        body: { kind, daily_minutes: minutes, exam_date: kind === "custom" && examDate ? examDate : null, days: kind === "custom" && !examDate ? 21 : null },
      });
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const options = [
    { k: "30", title: "30-day plan", pace: "Steady pace", body: "Cover every subject with weekly mocks and time for revision.", icon: CalendarDays, hue: HUES.blue },
    { k: "14", title: "14-day plan", pace: "Fast track", body: "Focus on daily practice and two full mocks before your test.", icon: Rocket, hue: HUES.orange },
    { k: "custom", title: "Custom plan", pace: "Flexible", body: "Set your exam date or start with a 21-day schedule.", icon: Timer, hue: HUES.violet },
  ] as const;

  return (
    <div className="@container space-y-5">
      <fieldset className="min-w-0">
        <legend className="mb-3 text-lg font-bold text-forest-950">Choose your pace</legend>
        <div className="grid gap-3 @2xl:grid-cols-3 @2xl:gap-4">
          {options.map((o) => (
            <label
              key={o.k}
              className={cn(
                "relative flex cursor-pointer overflow-hidden rounded-2xl border bg-surface shadow-card transition-shadow has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-forest-900 @2xl:flex-col",
                kind === o.k ? "border-forest-900 ring-2 ring-forest-900" : cn("border-line", o.hue.hover),
              )}
            >
              <input
                type="radio"
                name="plan-kind"
                className="sr-only"
                checked={kind === o.k}
                onChange={() => setKind(o.k)}
              />
              <span className={cn("relative flex w-16 shrink-0 items-center justify-center overflow-hidden text-white @2xl:h-28 @2xl:w-full @2xl:justify-start @2xl:px-5", o.hue.grad)}>
                <o.icon className="absolute -right-3 -bottom-6 hidden size-32 -rotate-12 text-white/15 @2xl:block" strokeWidth={1.5} aria-hidden />
                <span className="grid size-11 place-items-center rounded-xl bg-white/15 ring-1 ring-white/30 @2xl:size-14">
                  <o.icon className="size-6 @2xl:size-7" aria-hidden />
                </span>
              </span>
              <span className="block flex-1 p-4 @2xl:p-5">
                <span className={cn("block pr-6 text-xs font-bold tracking-wide uppercase", o.hue.text)}>{o.pace}</span>
                <span className="mt-1 block text-lg font-extrabold tracking-tight text-forest-950 @2xl:text-xl">{o.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{o.body}</span>
              </span>
              <span aria-hidden className={cn("absolute top-3 right-3 grid size-6 place-items-center rounded-full border-2 @2xl:top-32 @2xl:right-4",
                kind === o.k ? "border-forest-900 bg-forest-900 text-white" : "border-line-strong")}>
                {kind === o.k && <Check className="size-4" strokeWidth={3} />}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid items-start gap-5 rounded-2xl border border-line bg-surface p-4 shadow-card @2xl:grid-cols-[1fr_auto] @2xl:p-6">
        <fieldset className="min-w-0">
          <legend className="flex items-center gap-2 text-base font-bold text-forest-950">
            <Clock3 className="size-5 text-forest-900" aria-hidden /> Time per day
          </legend>
          <div className="mt-3 flex max-w-md gap-1 rounded-xl bg-sage-100 p-1">
            {MINUTES.map((m) => (
              <label key={m} className={cn(
                "grid h-10 flex-1 cursor-pointer place-items-center rounded-lg text-sm font-bold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-forest-900",
                minutes === m ? "bg-forest-900 text-white shadow-sm" : "text-ink-soft hover:bg-surface",
              )}>
                <input type="radio" name="daily-minutes" className="sr-only" checked={minutes === m} onChange={() => setMinutes(m)} />
                {m < 60 ? `${m} min` : `${m / 60} h`}
              </label>
            ))}
          </div>
        </fieldset>
        {kind === "custom" && (
          <div className="min-w-0 @2xl:col-start-1">
            <label htmlFor="exam_date" className="text-sm font-bold text-forest-950">
              Exam date
            </label>
            <Input id="exam_date" type="date" className="mt-2" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
            <p className="mt-1 text-xs text-muted">7 to 120 days from today. Leave empty for a 21-day plan.</p>
          </div>
        )}
        <Button size="lg" className="@2xl:col-start-2 @2xl:row-start-1 @2xl:self-end" onClick={create} loading={busy}>
          <Rocket className="h-4 w-4" aria-hidden /> {hasPlan ? "Create new plan" : "Create my plan"}
        </Button>
      </div>
      {error && <Alert>{error}</Alert>}
      <p className="text-xs text-muted">
        The plan follows your category&apos;s official weightage and gives extra days to the subjects where your accuracy is lowest.
      </p>
    </div>
  );
}

export function DeletePlanButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="secondary"
      size="sm"
      loading={busy}
      onClick={async () => {
        if (!window.confirm("Delete this study plan?")) return;
        setBusy(true);
        await api("/study-plans/current", { method: "DELETE" }).catch(() => {});
        router.refresh();
        setBusy(false);
      }}
    >
      Delete plan
    </Button>
  );
}
