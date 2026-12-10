import Link from "next/link";
import { Crown, Lock } from "lucide-react";

import { cn } from "@/lib/utils";

export const PREMIUM_PRICE = 200;
export const PREMIUM_DAYS = 30;

/** Shown when the free plan's limit is reached: what happened and how to unlock. */
export function PremiumPrompt({ message, className }: { message: string; className?: string }) {
  return (
    <div role="status" className={cn("rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-950", className)}>
      <p className="flex items-start gap-2">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
        <span>{message}</span>
      </p>
      <Link
        href="/premium"
        className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-sm font-bold text-forest-950 hover:bg-amber-500"
      >
        <Crown className="h-4 w-4" aria-hidden /> Get Premium: Rs {PREMIUM_PRICE} for {PREMIUM_DAYS} days
      </Link>
    </div>
  );
}

/** One-line note on pages with a free allowance, e.g. "1 of 1 free past paper left". */
export function FreePlanNote({
  left,
  free,
  what,
  className,
}: {
  left: number | null | undefined;
  free: number;
  what: { one: string; many: string };
  className?: string;
}) {
  if (left === null || left === undefined) return null; // Premium
  const name = free === 1 ? what.one : what.many;
  return (
    <div className={cn("flex flex-col gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <p className="flex items-center gap-2.5 text-sm text-amber-950">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-700">
          <Crown className="h-4 w-4" aria-hidden />
        </span>
        <span>
          <b>Free plan:</b>{" "}
          {left > 0 ? (
            <>
              {left} of {free} free {name} left for this test.
            </>
          ) : (
            <>You have used your free {name} for this test.</>
          )}{" "}
          Premium opens everything.
        </span>
      </p>
      <Link
        href="/premium"
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-sm font-bold text-forest-950 hover:bg-amber-500"
      >
        Rs {PREMIUM_PRICE} for {PREMIUM_DAYS} days
      </Link>
    </div>
  );
}
