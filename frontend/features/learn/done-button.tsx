"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";

import { api, errorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

export function DoneButton({ lessonId, done, nextHref, className }: { lessonId: number; done: boolean; nextHref?: string; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      await api(`/learn/lessons/${lessonId}/done`, { method: "PUT", body: { done: !done } });
      // Refresh first: it drops cached pages, so /learn shows the new progress.
      router.refresh();
      if (!done && nextHref) router.push(nextHref);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        aria-pressed={done}
        className={cn(
          "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors disabled:opacity-60",
          done
            ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            : "bg-teal-600 text-white hover:bg-teal-700",
        )}
      >
        {done ? <CheckCircle2 className="h-5 w-5" aria-hidden /> : <Circle className="h-5 w-5" aria-hidden />}
        {done ? "Learned" : nextHref ? "Mark as learned & next" : "Mark as learned"}
      </button>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
    </div>
  );
}
