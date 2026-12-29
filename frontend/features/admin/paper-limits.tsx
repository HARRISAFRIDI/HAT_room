"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api/client";
import type { AdminPayments } from "@/lib/api/types";

type Limits = AdminPayments["paper_limits"];
type Scope = keyof Limits | "both";

export function PaperLimits({ limits, canChange }: { limits: Limits; canChange: boolean }) {
  const router = useRouter();
  const [scope, setScope] = useState<Scope>("both");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const current = scope === "both" ? (limits.HAT === limits.USAT ? limits.HAT : "") : limits[scope];
  const field = "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm";

  return (
    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
      <h2 className="font-bold text-forest-950">Free past paper attempts</h2>
      <p className="mt-1 text-sm text-muted">
        Students can choose any paper. Each start counts toward the limit for that category.
        Set 0 to require Premium for new attempts, or 1 for one free attempt. All papers stay visible.
        Students can finish a paper already started.
      </p>
      <p className="mt-3 text-sm font-semibold text-forest-950">
        HAT · {limits.HAT || "None"} &nbsp; / &nbsp; USAT · {limits.USAT || "None"}
      </p>
      {canChange && (
        <form
          className="mt-3 flex flex-wrap items-end gap-3 text-sm"
          onChange={() => setMessage("")}
          onSubmit={async (event) => {
            event.preventDefault();
            const limit = Number(new FormData(event.currentTarget).get("limit"));
            setBusy(true);
            try {
              await api("/admin/payments/past-papers", { method: "PUT", body: { exam: scope, limit } });
              setMessage("Free attempts saved.");
              router.refresh();
            } catch (error) {
              setMessage(errorMessage(error));
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>Apply to
            <select className={field} disabled={busy} value={scope} onChange={(e) => setScope(e.target.value as Scope)}>
              <option value="both">Both HAT and USAT</option>
              <option value="HAT">HAT only</option>
              <option value="USAT">USAT only</option>
            </select>
          </label>
          <label>Attempts per category
            <input key={scope + current} className={field} type="number" name="limit" required
              min={0} max={2147483647} defaultValue={current} placeholder="Enter a limit" disabled={busy} />
          </label>
          <Button type="submit" loading={busy}>Save limit</Button>
          <span role="status" className="py-2 text-muted">{message}</span>
        </form>
      )}
    </section>
  );
}
