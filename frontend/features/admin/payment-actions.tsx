"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api/client";

/** Approve (opens Premium for `days`) or reject (with a reason the student sees). */
export function PaymentActions({ id, days, name }: { id: number; days: number; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function review(approve: boolean) {
    let note: string | null = null;
    if (approve) {
      if (!window.confirm(`Approve this payment and open Premium for ${name} for ${days} days?`)) return;
    } else {
      note = window.prompt(`Why is ${name}'s receipt not approved? The student will see this.`, "Payment not received");
      if (note === null) return;
    }
    setBusy(approve ? "approve" : "reject");
    setMsg(null);
    try {
      await api(`/admin/payments/${id}/review`, { method: "POST", body: { approve, days, note: note || null } });
      router.refresh();
    } catch (e) {
      setMsg(errorMessage(e));
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" loading={busy === "approve"} disabled={busy !== null} onClick={() => review(true)}>
          <Check className="h-4 w-4" aria-hidden /> Approve {days} days
        </Button>
        <Button size="sm" variant="secondary" loading={busy === "reject"} disabled={busy !== null} onClick={() => review(false)}>
          <X className="h-4 w-4" aria-hidden /> Reject
        </Button>
      </div>
      {msg && <p className="text-xs text-danger">{msg}</p>}
    </div>
  );
}
