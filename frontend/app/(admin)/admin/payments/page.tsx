import type { Metadata } from "next";
import Link from "next/link";
import { Crown, ExternalLink, Power, ShieldAlert } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Badge, EmptyState } from "@/components/ui/card";
import { ActionButton } from "@/features/admin/action-button";
import { PaperLimits } from "@/features/admin/paper-limits";
import { PaymentAccounts } from "@/features/admin/payment-accounts";
import { PaymentActions } from "@/features/admin/payment-actions";
import { pageApi, requireAdmin } from "@/lib/api/server";
import type { AdminPayments } from "@/lib/api/types";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Payments" };

const TABS = [
  { key: "pending", label: "Waiting" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
] as const;
type Tab = (typeof TABS)[number]["key"];

const TONE = { pending: "gold", approved: "success", rejected: "danger" } as const;

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const tab: Tab = TABS.some((t) => t.key === sp.status) ? (sp.status as Tab) : "pending";
  const data = await pageApi<AdminPayments>(`/admin/payments${tab === "all" ? "" : `?status=${tab}`}`, {}, "/admin/payments");
  const canReview = me.is_super_admin;

  return (
    <>
      <PageHeader
        eyebrow="People"
        title="Payments"
        description="Check each receipt against the receiving account before approving Premium."
      />

      {!canReview && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
          Only a super admin can approve or reject payments and change Premium. You can view them here.
        </div>
      )}

      <PremiumSwitch enabled={data.enabled} canChange={canReview} paid={data.premium_users.length} />
      <PaymentAccounts key={JSON.stringify(data.accounts)} initial={data.accounts} canChange={canReview} />
      <PaperLimits limits={data.paper_limits} canChange={canReview} />

      <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div>
          <h2 className="font-bold text-forest-950">Premium price &middot; Rs {data.price}</h2>
          <p className="mt-1 text-sm text-slate-600">
            Applies to new purchases and renewals. Active plans and submitted receipts stay unchanged.
          </p>
        </div>
        {canReview && (
          <div className="flex gap-2">
            {[-100, 100].map((delta) => {
              const next = data.price + delta;
              if (next < 100) return null;
              return (
                <ActionButton
                  key={next}
                  path="/admin/payments/price"
                  method="PATCH"
                  body={{ expected_price: data.price, delta }}
                  confirmText={`Change the Premium price from Rs ${data.price} to Rs ${next}?`}
                >
                  {delta < 0 ? "Decrease" : "Increase"} Rs 100
                </ActionButton>
              );
            })}
          </div>
        )}
      </section>

      <nav className="mb-5 flex flex-wrap gap-2" aria-label="Payment status">
        {TABS.map((t) => {
          const n = t.key === "all" ? null : data.counts[t.key];
          return (
            <Link
              key={t.key}
              href={t.key === "pending" ? "/admin/payments" : `/admin/payments?status=${t.key}`}
              aria-current={tab === t.key ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold",
                tab === t.key ? "border-forest-900 bg-forest-900 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-forest-600",
              )}
            >
              {t.label}
              {n !== null && (
                <span className={cn("tabular rounded-full px-1.5 text-xs", tab === t.key ? "bg-white/20" : "bg-slate-100")}>{n}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {data.items.length === 0 ? (
        <EmptyState
          title={tab === "pending" ? "No receipts waiting" : "Nothing here yet"}
          description={tab === "pending" ? "New receipts from students appear here." : undefined}
        />
      ) : (
        <ul className="space-y-3">
          {data.items.map((p) => {
            const receipt = `/api/v1/admin/payments/${p.id}/receipt`;
            return (
              <li key={p.id} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <a href={receipt} target="_blank" rel="noreferrer" className="group relative block overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  {/* eslint-disable-next-line @next/next/no-img-element -- private image served by the API */}
                  <img src={receipt} alt={`Receipt from ${p.full_name}`} className="h-40 w-full object-cover object-top sm:h-44" loading="lazy" />
                  <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/55 py-1 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Open full size
                  </span>
                </a>
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-forest-950">{p.full_name}</p>
                      <p className="truncate text-sm text-slate-500">
                        {p.email}
                        {p.phone ? ` · ${p.phone}` : ""}
                        {p.category ? ` · ${p.category}` : ""}
                      </p>
                    </div>
                    <Badge tone={TONE[p.status]}>{p.status === "pending" ? "Waiting" : p.status === "approved" ? "Approved" : "Rejected"}</Badge>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="text-xs text-slate-500">Amount</dt>
                      <dd className="tabular font-semibold">Rs {p.amount}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Transaction ID</dt>
                      <dd className="tabular break-all font-semibold">{p.transaction_ref ?? "-"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Paid from</dt>
                      <dd className="tabular font-semibold">{p.sender_number ?? "-"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Sent</dt>
                      <dd className="font-semibold">{formatDate(p.created_at)}</dd>
                    </div>
                  </dl>
                  {p.status !== "pending" && (
                    <p className="text-sm text-slate-600">
                      {p.status === "approved" ? `Approved for ${p.days} days` : "Rejected"}
                      {p.reviewer ? ` by ${p.reviewer}` : ""}
                      {p.reviewed_at ? ` on ${formatDate(p.reviewed_at)}` : ""}
                      {p.admin_note ? `. Note: ${p.admin_note}` : ""}
                    </p>
                  )}
                  {p.premium_active && p.premium_until && (
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      <Crown className="h-3.5 w-3.5" aria-hidden /> Premium until {formatDate(p.premium_until)}
                    </p>
                  )}
                  {p.status === "pending" && canReview && <PaymentActions id={p.id} days={p.days} name={p.full_name} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <section aria-labelledby="active" className="mt-10">
        <h2 id="active" className="text-lg font-bold text-forest-950">
          Students with Premium now
        </h2>
        {data.premium_users.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No student has Premium at the moment.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {data.premium_users.map((u) => (
              <li key={u.user_id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{u.full_name}</p>
                  <p className="truncate text-sm text-slate-500">
                    {u.email} · until {formatDate(u.premium_until)}
                  </p>
                </div>
                {canReview && (
                  <div className="flex gap-2">
                    <ActionButton path={`/admin/students/${u.user_id}/premium`} body={{ days: 30 }} confirmText={`Add 30 days of Premium for ${u.full_name}?`}>
                      +30 days
                    </ActionButton>
                    <ActionButton
                      path={`/admin/students/${u.user_id}/premium`}
                      body={{ days: null }}
                      variant="ghost"
                      confirmText={`End Premium for ${u.full_name} now?`}
                    >
                      End Premium
                    </ActionButton>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

/** Site-wide switch: Premium on (free plan limits apply) or off (everything free). */
function PremiumSwitch({ enabled, canChange, paid }: { enabled: boolean; canChange: boolean; paid: number }) {
  return (
    <section
      aria-label="Premium for all students"
      className={cn(
        "mb-6 flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between",
        enabled ? "border-emerald-200 bg-emerald-50/60" : "border-slate-300 bg-slate-50",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white",
            enabled ? "bg-emerald-600" : "bg-slate-500",
          )}
        >
          <Power className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="font-bold text-forest-950">
            Premium is {enabled ? "on" : "off"} for all students
          </p>
          <p className="mt-0.5 max-w-2xl text-sm text-slate-600">
            {enabled
              ? "Free students have limited past papers, practice sessions and lessons. Premium opens everything."
              : "Everything is open to every student for free, and new payments are paused. Turn it back on to bring the free-plan limits back."}{" "}
            Students who already paid keep their Premium days either way{paid ? ` (${paid} now)` : ""}.
          </p>
        </div>
      </div>
      {canChange && (
        <ActionButton
          path="/admin/payments/switch"
          method="PUT"
          body={{ enabled: !enabled }}
          variant={enabled ? "secondary" : "primary"}
          confirmText={
            enabled
              ? "Turn Premium off? Every student gets everything free and payments pause. Paid students keep their days."
              : "Turn Premium on? Free students go back to the free-plan limits. Paid students keep their days."
          }
        >
          {enabled ? "Turn Premium off" : "Turn Premium on"}
        </ActionButton>
      )}
    </section>
  );
}
