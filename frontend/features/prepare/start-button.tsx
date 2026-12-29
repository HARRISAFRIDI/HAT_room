"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/button";
import { PremiumPrompt } from "@/features/premium/premium-prompt";
import { api, errorMessage, isPremiumError } from "@/lib/api/client";

export function StartButton({
  endpoint,
  body,
  children,
  variant,
  size,
  className,
  disabled,
  essays = false,
  premiumRequired = false,
  confirmText,
  warning,
}: {
  endpoint: "/practice" | "/attempts" | "/essay-practice" | `/past-papers/${number}/start`;
  body: Record<string, unknown>;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  disabled?: boolean;
  essays?: boolean;
  premiumRequired?: boolean;
  confirmText?: string;
  /** Shown on the first click; the student can still start from inside it. */
  warning?: ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [premium, setPremium] = useState<string | null>(null);
  const [warned, setWarned] = useState(false);

  async function start(force = false) {
    if (premiumRequired) {
      setPremium("Please purchase Premium to solve this past paper.");
      return;
    }
    if (warning && !warned && !force) {
      setWarned(true);
      return;
    }
    if (confirmText && !window.confirm(confirmText)) return;
    setLoading(true);
    setError(null);
    setPremium(null);
    try {
      const { id } = await api<{ id: string; resumed: boolean }>(endpoint, { method: "POST", body });
      router.push(essays ? `/attempt/${id}/essays` : `/attempt/${id}`);
    } catch (e) {
      if (isPremiumError(e)) setPremium(e.message);
      else setError(errorMessage(e));
      setLoading(false);
    }
  }

  return (
    <div className={className}>
      <Button variant={variant} size={size} onClick={() => start()} loading={loading} disabled={disabled} className="w-full sm:w-auto">
        {children}
      </Button>
      {warning && warned && (
        <div role="alert" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left text-slate-800">
          {warning}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Button size="sm" onClick={() => start(true)} loading={loading}>
              Start practice anyway
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setWarned(false)} disabled={loading}>
              Keep learning
            </Button>
          </div>
        </div>
      )}
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
      {premium && <PremiumPrompt message={premium} href={endpoint.startsWith("/past-papers/") ? "/premium#pay" : "/premium"} className="mt-2 text-left" />}
    </div>
  );
}
