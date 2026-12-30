"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { api, errorMessage } from "@/lib/api/client";
import type { PaymentAccount } from "@/lib/api/types";

export function PaymentAccounts({ initial, canChange }: { initial: PaymentAccount[]; canChange: boolean }) {
  const router = useRouter();
  const [accounts, setAccounts] = useState(initial);
  const [editing, setEditing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const current = editing === null ? undefined : accounts[editing];

  async function save(next: PaymentAccount[]) {
    setBusy(true);
    setError("");
    try {
      const result = await api<{ accounts: PaymentAccount[] }>("/admin/payments/accounts", {
        method: "PUT",
        body: { expected: accounts, accounts: next },
      });
      setAccounts(result.accounts);
      setEditing(null);
      router.refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function edit(index: number | null) {
    setEditing(index);
    setError("");
  }

  return (
    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-forest-950">Payment accounts</h2>
          <p className="mt-1 text-sm text-slate-600">
            {accounts.length ? "These details appear on the student Premium page." : "No receiving accounts. New payments are paused."}
          </p>
        </div>
        {canChange && editing === null && (
          <Button variant="secondary" disabled={busy || accounts.length >= 30} onClick={() => edit(accounts.length)}>Add account</Button>
        )}
      </div>
      <ul className="mt-3 divide-y divide-slate-100">
        {accounts.map((account, i) => (
          <li key={i} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <p className="font-bold text-forest-950">{account.method}</p>
              <p className="mt-1 text-slate-700">{account.account_name} &middot; <span className="tabular">{account.account_number}</span></p>
            </div>
            {canChange && editing === null && (
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={busy} onClick={() => edit(i)}>Edit</Button>
                <Button variant="ghost" size="sm" className="text-danger" disabled={busy} onClick={() => {
                  const warning = accounts.length === 1 ? " This will pause new payments." : "";
                  if (window.confirm(`Delete ${account.method} account ${account.account_number}?${warning}`)) {
                    void save(accounts.filter((_, index) => index !== i));
                  }
                }}>Delete</Button>
              </div>
            )}
          </li>
        ))}
      </ul>
      {canChange && editing !== null && (
        <form className="mt-2 space-y-4 rounded-xl bg-slate-50 p-4" onSubmit={event => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          const account = {
            method: String(fields.get("method")).trim(),
            account_name: String(fields.get("account_name")).trim(),
            account_number: String(fields.get("account_number")).replace(/\s/g, "").toUpperCase(),
          };
          if (!account.method || !account.account_name || !/^(?:[0-9]{6,34}|[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30})$/.test(account.account_number)) {
            setError("Enter a bank or wallet, account title and valid account number or IBAN.");
            return;
          }
          const next = [...accounts];
          next[editing] = account;
          void save(next);
        }}>
          <h3 className="font-bold">{current ? "Edit payment account" : "Add payment account"}</h3>
          <fieldset disabled={busy} className="grid gap-3 md:grid-cols-3">
            <Field label="Bank or wallet" htmlFor="method">
              <Input id="method" name="method" required maxLength={60} defaultValue={current?.method} />
            </Field>
            <Field label="Account title" htmlFor="account_name">
              <Input id="account_name" name="account_name" required maxLength={120} defaultValue={current?.account_name} />
            </Field>
            <Field label="Account number or IBAN" htmlFor="account_number">
              <Input id="account_number" name="account_number" required maxLength={48} defaultValue={current?.account_number} />
            </Field>
          </fieldset>
          <div className="flex gap-2">
            <Button type="submit" loading={busy}>Save account</Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => edit(null)}>Cancel</Button>
          </div>
        </form>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
    </section>
  );
}
