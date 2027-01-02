"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { api, errorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

const GOALS = [10, 20, 30, 40, 60, 100];

export function GoalForm({ current }: { current: number }) {
  const router = useRouter();
  const [goal, setGoal] = useState(current);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await api("/me", { method: "PATCH", body: { daily_goal: goal } });
      setMsg({ ok: true, text: "Daily goal saved." });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {msg && <Alert tone={msg.ok ? "success" : "danger"}>{msg.text}</Alert>}
      <div>
        <p className="text-sm font-semibold text-ink-soft">Questions per day</p>
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6" role="radiogroup" aria-label="Daily goal">
          {GOALS.map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={goal === g}
              onClick={() => setGoal(g)}
              className={cn(
                "tabular h-10 rounded-xl border-2 text-sm font-bold transition-colors",
                goal === g ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-line text-ink-soft hover:border-emerald-200",
              )}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
      <Button onClick={save} loading={busy} disabled={goal === current}>
        Save goal
      </Button>
    </div>
  );
}
