"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronRight, Download, TrendingUp } from "lucide-react";
import { Alert, Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Columns } from "@/features/admin/charts";
import { api, errorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

type Day = { day: string; amount: number; payments: number };
type Approval = { id: number; approved_at: string; amount: number };
const time = new Intl.DateTimeFormat("en-GB", { timeStyle: "medium", timeZone: "Asia/Karachi" });
const short = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const money = (amount: number) => "Rs " + amount.toLocaleString("en-US");

function exportDays(days: Day[]) {
  const csv = ["Approval date (PKT),Approved payments,Amount (PKR)",
    ...days.map(d => [d.day, d.payments, d.amount].join(","))].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = `receipts-${days[0].day}-to-${days[days.length - 1].day}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Approvals({ day }: { day: Day }) {
  const [rows, setRows] = useState<Approval[]>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api<Approval[]>(`/admin/finance/approvals?day=${day.day}`, { signal })
      .then(data => { if (!signal.aborted) setRows(data); })
      .catch(e => { if (!signal.aborted) setError(errorMessage(e)); });
    return () => controller.abort();
  }, [day.day, attempt]);

  if (error) return (
    <Alert>
      {error}
      <button type="button" className="ml-2 font-bold underline" onClick={() => {
        setError("");
        setAttempt(n => n + 1);
      }}>Try again</button>
    </Alert>
  );
  if (!rows) return <p role="status" className="text-sm text-muted">Loading approvals…</p>;
  const total = rows.reduce((sum, row) => sum + row.amount, 0);
  return (
    <>
      <p className="mb-3 text-sm font-semibold">{money(total)} received · {rows.length} approved · PKT</p>
      {(total !== day.amount || rows.length !== day.payments) && (
        <Alert tone="info">Payments have changed. Refresh the page to update the report.</Alert>
      )}
      <ul className="tabular divide-y divide-line text-sm">
        {rows.map(row => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <a href={`/api/v1/admin/payments/${row.id}/receipt`} target="_blank" rel="noreferrer"
              className="inline-flex min-h-10 items-center gap-1 font-semibold text-forest-800 hover:underline">
              Receipt #{row.id} <ArrowUpRight size={15} aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <time className="text-muted" dateTime={row.approved_at}>{time.format(new Date(row.approved_at))}</time>
            <strong>{money(row.amount)}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}

export function FinanceReport({ daily }: { daily: Day[] }) {
  const [selected, setSelected] = useState<Day | null>(null);
  const [range, setRange] = useState<7 | 30 | 90>(30);
  const days = daily.slice(-range);
  const amount = days.reduce((n, d) => n + d.amount, 0);
  const payments = days.reduce((n, d) => n + d.payments, 0);
  const best = days.reduce((a, b) => b.amount >= a.amount ? b : a);
  const stats = [
    ["Total received", money(amount)],
    ["Approved payments", payments.toLocaleString("en-US")],
    ["Daily average", money(Math.round(amount / days.length))],
    [amount ? "Best day · " + short.format(new Date(best.day)) : "Best day", amount ? money(best.amount) : "—"],
  ];
  return (
    <div className="mt-6 space-y-6">
      <Card className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
              <TrendingUp className="text-forest-900" size={21} aria-hidden /> Daily receipts
            </h2>
            <p className="mt-1 text-sm text-muted">
              {date.format(new Date(days[0].day))} – {date.format(new Date(days[days.length - 1].day))} · PKR
            </p>
          </div>
          <div role="group" aria-label="Reporting period" className="flex rounded-xl bg-sage-100 p-1">
            {([7, 30, 90] as const).map(n => (
              <button key={n} type="button" aria-pressed={range === n} onClick={() => setRange(n)}
                className={cn("min-h-10 rounded-lg px-3 text-sm font-bold", range === n ? "bg-white text-forest-800 shadow-sm" : "text-muted hover:text-ink")}>
                {n} days
              </button>
            ))}
          </div>
        </div>
        <dl aria-live="polite" className="my-6 grid grid-cols-2 gap-4 rounded-2xl bg-forest-50 p-4 lg:grid-cols-4">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-semibold text-muted">{label}</dt>
              <dd className="tabular mt-1 text-base font-extrabold tracking-tight text-[#15356a] [overflow-wrap:anywhere] sm:text-lg">{value}</dd>
            </div>
          ))}
        </dl>
        {amount ? (
          <div className="pt-7">
            <Columns key={range} height={210} color="#2664cf" unit={["PKR", "PKR"]}
              tickEvery={range === 7 ? 2 : range === 30 ? 7 : 22}
              data={days.map(d => ({ key: d.day, label: short.format(new Date(d.day)), value: d.amount }))} />
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-line py-14 text-center text-sm text-muted">No payments were approved during this period.</p>
        )}
      </Card>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight">Daily breakdown</h2>
            <p className="text-sm text-muted">Select a payment count to view receipts and approval times.</p>
          </div>
          <button type="button" onClick={() => exportDays(days)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3 text-sm font-bold text-forest-800 hover:bg-forest-50">
            <Download size={16} aria-hidden /> Export CSV
          </button>
        </div>
        <div key={range} className="max-h-96 overflow-auto">
          <table className="tabular w-full text-left text-xs sm:text-sm">
            <caption className="sr-only">Approved payments by day for the last {range} days</caption>
            <thead className="sticky top-0 bg-sage-100 text-muted">
              <tr>
                <th scope="col" className="px-3 py-3 sm:px-6">Date</th>
                <th scope="col" className="text-right">Payments</th>
                <th scope="col" className="px-3 text-right sm:px-6">Received</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {days.slice().reverse().map(d => (
                <tr key={d.day} className="hover:bg-forest-50">
                  <th scope="row" className="px-3 py-3.5 font-semibold sm:px-6">{date.format(new Date(d.day))}</th>
                  <td className="text-right text-muted">
                    {d.payments ? (
                      <button type="button" aria-haspopup="dialog"
                        aria-label={`View ${d.payments} approved payment${d.payments === 1 ? "" : "s"} for ${date.format(new Date(d.day))}`}
                        onClick={() => setSelected(d)}
                        className="inline-flex min-h-10 min-w-11 items-center justify-center gap-1 rounded-lg bg-forest-50 px-2 font-bold text-forest-900 hover:bg-forest-100">
                        {d.payments} <ChevronRight size={14} aria-hidden />
                      </button>
                    ) : 0}
                  </td>
                  <td className={cn("px-3 text-right font-bold sm:px-6", d.amount ? "text-teal-800" : "text-muted")}>{money(d.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Dialog open={!!selected} onClose={() => setSelected(null)}
        title={selected ? `Approvals · ${date.format(new Date(selected.day))}` : ""}>
        {selected && <Approvals key={selected.day} day={selected} />}
      </Dialog>
    </div>
  );
}
