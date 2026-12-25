"use client";

import { useState, type FormEvent } from "react";
import { LogOut, Trash2 } from "lucide-react";

import { Button, buttonClass } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import { api, errorMessage } from "@/lib/api/client";

/** Log out, or delete the account with everything in it. */
export function LeaveAccount({ email, hasPassword, premium }: { email: string; hasPassword: boolean; premium: boolean }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await api("/me/delete", { method: "POST", body: { confirm: "DELETE", password: hasPassword ? f.get("password") : null } });
      try {
        sessionStorage.clear();
      } catch {
        // storage blocked: nothing kept there anyway
      }
      // Full page load, so nothing of the old account stays in memory.
      window.location.replace("/register?deleted=1");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  function show() {
    setTyped("");
    setError(null);
    setOpen(true);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-soft">Log out on this device. Your progress is kept.</p>
        {/* Plain <a>: a prefetching <Link> would log the student out. */}
        <a href="/logout" className={buttonClass("secondary", "md", "shrink-0")}>
          <LogOut className="h-4 w-4" aria-hidden /> Log out
        </a>
      </div>
      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-soft">Delete your profile and all your data for good.</p>
        <Button type="button" variant="danger" onClick={show} className="shrink-0">
          <Trash2 className="h-4 w-4" aria-hidden /> Delete profile
        </Button>
      </div>

      <Dialog open={open} onClose={() => !busy && setOpen(false)} title="Delete your profile?">
        <form onSubmit={submit} className="space-y-4">
          <p className="text-sm text-ink-soft">
            This deletes <b className="[overflow-wrap:anywhere]">{email}</b> and everything in it: test results, practice history, mistakes, study
            plans, flashcards, forum posts and payment records. <b>It cannot be undone.</b>
          </p>
          {premium && <Alert>Your Premium plan is still active. Deleting your profile ends it, and it will not come back if you sign up again.</Alert>}
          {hasPassword && (
            <Field label="Your password" htmlFor="delete-password">
              <Input id="delete-password" name="password" type="password" autoComplete="current-password" required />
            </Field>
          )}
          <Field label="Type DELETE to confirm" htmlFor="delete-confirm">
            <Input id="delete-confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} required />
          </Field>
          {error && <Alert>{error}</Alert>}
          <div className="flex gap-2">
            <Button type="submit" variant="danger" loading={busy} disabled={typed.trim().toUpperCase() !== "DELETE"}>
              Delete everything
            </Button>
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
