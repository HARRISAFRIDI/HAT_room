import type { Metadata } from "next";
import Image from "next/image";
import { Check, CheckCircle2, Clock3, Crown, Gift, Mail, Minus, ShieldCheck, XCircle } from "lucide-react";

import { CopyNumber, PaymentForm } from "@/features/premium/payment-form";
import { pageApi, requireUser } from "@/lib/api/server";
import type { PremiumStatus } from "@/lib/api/types";
import { SUPPORT_EMAIL } from "@/lib/site";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Premium" };

function Row({ label, free, premium }: { label: string; free: string | null; premium: string }) {
  return (
    <tr className="border-t border-slate-100">
      <th scope="row" className="py-3 pr-3 text-left font-semibold text-slate-800">
        {label}
      </th>
      <td className="px-3 py-3 text-slate-600">
        {free ?? <Minus className="h-4 w-4 text-slate-300" aria-label="Not included" />}
      </td>
      <td className="py-3 pl-3 font-semibold text-forest-900">
        <span className="inline-flex items-center gap-1.5">
          <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> {premium}
        </span>
      </td>
    </tr>
  );
}

export default async function PremiumPage() {
  const [, s] = await Promise.all([requireUser("/premium"), pageApi<PremiumStatus>("/premium", {}, "/premium")]);
  const req = s.request;
  const pending = req?.status === "pending";
  // A super admin can switch Premium off: then everything is free and payments pause.
  const on = s.premium_enabled !== false;
  const freeLessons = s.usage.free_lessons_per_subject;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-forest-950 px-6 py-8 text-white sm:px-10">
        <span className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-amber-400/20" aria-hidden />
        <span className="pointer-events-none absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-amber-300/10" aria-hidden />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-forest-950">
              <Crown className="h-3.5 w-3.5" aria-hidden /> HATroom Premium
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Every past paper, all practice, every lesson</h1>
            <p className="mt-2 text-white/75">
              One payment opens everything for {s.days} days. Pay by {s.payment.method}, send the receipt, and we unlock your account.
            </p>
          </div>
          <div className="shrink-0 rounded-2xl bg-white/10 p-5 text-center ring-1 ring-white/20">
            {s.is_premium ? (
              <>
                <ShieldCheck className="mx-auto h-8 w-8 text-amber-300" aria-hidden />
                <p className="mt-2 text-lg font-bold">Premium is active</p>
                {s.premium_until && <p className="text-sm text-white/75">until {formatDate(s.premium_until)}</p>}
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-white/75">Premium</p>
                <p className="tabular mt-1 text-4xl font-extrabold">
                  Rs {pending ? req.amount : s.price}
                </p>
                <p className="text-sm text-white/75">for {s.days} days</p>
              </>
            )}
          </div>
        </div>
      </section>

      {!on && (
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-950">
          <Gift className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
          <div>
            <p className="font-bold">Everything is free right now</p>
            <p className="mt-0.5 text-sm">
              All past papers, practice and lessons are open to every student, so there is nothing to pay.
              {s.is_premium && s.premium_until
                ? ` Your Premium is safe: your days until ${formatDate(s.premium_until)} are kept.`
                : " Payments are paused for now."}
            </p>
          </div>
        </div>
      )}

      {/* Latest request */}
      {req && (
        <div
          role="status"
          className={cn(
            "flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm",
            req.status === "pending" && "border-blue-200 bg-blue-50 text-blue-950",
            req.status === "approved" && "border-emerald-200 bg-emerald-50 text-emerald-950",
            req.status === "rejected" && "border-red-200 bg-red-50 text-red-950",
          )}
        >
          {req.status === "pending" && <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden />}
          {req.status === "approved" && <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />}
          {req.status === "rejected" && <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden />}
          <div>
            {req.status === "pending" && (
              <>
                <p className="font-bold">Your receipt is being checked</p>
                <p>Rs {req.amount} submitted on {formatDate(req.created_at)}. Premium opens here as soon as it is approved; you do not need to send it again.</p>
              </>
            )}
            {req.status === "approved" && (
              <>
                <p className="font-bold">Payment approved</p>
                <p>Your receipt from {formatDate(req.created_at)} was approved for {req.days} days.</p>
              </>
            )}
            {req.status === "rejected" && (
              <>
                <p className="font-bold">Your last receipt was not approved</p>
                <p>
                  {req.admin_note ? <>Reason: {req.admin_note}. </> : null}
                  Check the payment and send a clear screenshot again below.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Free vs Premium */}
      <section aria-labelledby="compare" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 id="compare" className="text-lg font-bold text-forest-950">
          What Premium opens
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[30rem] text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500">
                <th scope="col" className="pb-2 font-semibold">
                  Feature
                </th>
                <th scope="col" className="px-3 pb-2 font-semibold">
                  Free
                </th>
                <th scope="col" className="pb-2 pl-3 font-semibold text-amber-700">
                  Premium
                </th>
              </tr>
            </thead>
            <tbody>
              <Row
                label="Past papers"
                free={s.usage.past_papers.free ? `${s.usage.past_papers.free} per category` : "None"}
                premium="All papers, as many times as you like"
              />
              <Row
                label="Section and subject practice"
                free={`${s.usage.practice.free} session per test`}
                premium="Unlimited"
              />
              <Row label="Learn lessons" free={`First ${freeLessons} in each subject`} premium="Every lesson" />
              <Row label="Quizzes, mock tests, Memorize, Mistake Notebook" free="Included" premium="Included" />
            </tbody>
          </table>
        </div>
      </section>

      {/* How to pay */}
      {on && !pending && (
        <section aria-labelledby="pay" className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <div>
            <h2 id="pay" className="text-lg font-bold text-forest-950">
              {s.is_premium ? `Add ${s.days} more days` : "How to pay"}
            </h2>
            <ol className="mt-3 space-y-2 text-sm text-slate-700">
              <li className="flex gap-2.5">
                <span className="tabular grid h-6 w-6 shrink-0 place-items-center rounded-full bg-forest-900 text-xs font-bold text-white">1</span>
                Send Rs {s.price} using one of the payment options below.
              </li>
              <li className="flex gap-2.5">
                <span className="tabular grid h-6 w-6 shrink-0 place-items-center rounded-full bg-forest-900 text-xs font-bold text-white">2</span>
                Take a screenshot of the success screen.
              </li>
              <li className="flex gap-2.5">
                <span className="tabular grid h-6 w-6 shrink-0 place-items-center rounded-full bg-forest-900 text-xs font-bold text-white">3</span>
                Upload it here. We check it and open Premium on your account.
              </li>
            </ol>
            <div className="mt-5 rounded-2xl border border-slate-200 p-4 text-center">
              <Image
                src="/premium/easypaisa-qr.jpeg"
                alt={`${s.payment.method} QR code for ${s.payment.account_name}`}
                width={720}
                height={788}
                className="mx-auto h-auto w-56"
              />
              <p className="mt-3 text-xs font-semibold text-slate-500">{s.payment.method} account</p>
              <p className="text-base font-bold text-forest-950">{s.payment.account_name}</p>
              <p className="tabular text-lg font-extrabold tracking-wide text-forest-900">{s.payment.account_number}</p>
              <div className="mt-2 flex justify-center">
                <CopyNumber value={s.payment.account_number} />
              </div>
            </div>
            <section className="mt-3 rounded-2xl bg-forest-50 p-4 text-center text-sm text-slate-700">
              <h3 className="font-bold text-forest-950">NayaPay or SadaPay</h3>
              <p className="mt-1">
                You can also pay <strong>{s.payment.account_name}</strong> using the same number,{" "}
                <strong className="tabular">{s.payment.account_number}</strong>.
              </p>
              <p className="mt-2">Please upload a screenshot of your receipt after paying.</p>
            </section>
          </div>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-forest-950">Send your receipt</h3>
            <p className="mb-4 mt-1 text-sm text-slate-600">
              After you pay, upload the screenshot. Only HATroom admins can see it.
            </p>
            <PaymentForm price={s.price} />
          </div>
        </section>
      )}

      {/* Help */}
      <section aria-labelledby="help" className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700">
            <Mail className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <h2 id="help" className="text-base font-bold text-forest-950">
              Questions about payment or Premium?
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Email us with your account email and a screenshot if you have one. We reply as soon as we can.
            </p>
          </div>
        </div>
        <a
          href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("HATroom Premium")}`}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-forest-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-forest-950"
        >
          <Mail className="h-4 w-4" aria-hidden /> {SUPPORT_EMAIL}
        </a>
      </section>
    </div>
  );
}
