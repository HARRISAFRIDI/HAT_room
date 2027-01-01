import type { Metadata } from "next";
import { ArrowUpRight, CalendarDays, Clock3, Landmark, Wallet } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { LinkButton } from "@/components/ui/button";
import { FinanceReport } from "@/features/admin/finance-report";
import { pageApi } from "@/lib/api/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Finance" };

type Total = { amount: number; payments: number };
type Summary = { approved: Total; pending: Total; daily: (Total & { day: string })[] };

export default async function FinancePage() {
  const { daily, approved, pending } = await pageApi<Summary>("/admin/finance", {}, "/admin/finance");
  const today = daily[daily.length - 1];
  const month = daily.filter(d => d.day.startsWith(today.day.slice(0, 7))).reduce(
    (sum, d) => ({ amount: sum.amount + d.amount, payments: sum.payments + d.payments }),
    { amount: 0, payments: 0 },
  );
  const cards = [
    { title: "Received today", icon: Wallet, total: today, color: "from-blue-800 to-blue-600" },
    { title: "This month", icon: CalendarDays, total: month, color: "from-teal-900 to-teal-700" },
    { title: "All-time receipts", icon: Landmark, total: approved, color: "from-indigo-950 to-indigo-700" },
    { title: "Pending review", icon: Clock3, total: pending, color: "from-amber-100 to-orange-100 text-amber-950" },
  ];

  return (
    <>
      <PageHeader eyebrow="Premium payments" title="Finance"
        description="Receipts count on the approval date in Pakistan time. Pending and rejected requests are excluded from received totals."
        action={<LinkButton href="/admin/payments">Review payments <ArrowUpRight size={17} aria-hidden /></LinkButton>}
      />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map(({ title, icon: Icon, total, color }) => (
          <section key={title} className={cn("relative min-w-0 overflow-hidden rounded-2xl bg-linear-to-br p-4 text-white shadow-card sm:p-5", color)}>
            <div aria-hidden className="absolute -top-16 -right-12 size-36 rounded-full border-[20px] border-current opacity-[.07]" />
            <Icon size={23} aria-hidden />
            <h2 className="mt-4 text-sm font-semibold text-inherit">{title}</h2>
            <p className="tabular mt-1 text-xl font-extrabold tracking-tight [overflow-wrap:anywhere] sm:text-2xl">
              <span className="text-sm font-semibold">Rs</span> {total.amount.toLocaleString("en-US")}
            </p>
            <p className="mt-2 text-xs font-medium">{total.payments.toLocaleString("en-US")} {total === pending ? "pending" : "approved"} payment{total.payments === 1 ? "" : "s"}</p>
          </section>
        ))}
      </div>
      <FinanceReport daily={daily} />
      <p className="mt-4 text-xs leading-relaxed text-muted">Figures use the amounts stored on premium requests still on file. They exclude manual access grants and do not represent a bank balance.</p>
    </>
  );
}
