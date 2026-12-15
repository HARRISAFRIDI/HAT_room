"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PenLine, Send, ShieldBan, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { api, errorMessage } from "@/lib/api/client";
import type { ForumSection } from "@/lib/api/types";

import { SECTION_LABEL } from "./sections";

/** "Ask a question": opens a short form, then takes the student to the new thread. */
export function NewThreadForm({ sections, isAdmin, defaultSection }: { sections: ForumSection[]; isAdmin: boolean; defaultSection?: ForumSection }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ id: number }>("/forum/threads", {
        method: "POST",
        body: {
          section: String(f.get("section")),
          title: String(f.get("title") ?? ""),
          body: String(f.get("body") ?? ""),
          everyone: f.get("everyone") === "on",
        },
      });
      router.push(`/forum/${res.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <Button type="button" onClick={() => setOpen(true)}>
        <PenLine className="h-4 w-4" aria-hidden /> Ask a question
      </Button>
    );
  }

  return (
    <form onSubmit={submit} className="mb-6 rounded-2xl border border-line/80 bg-surface p-5 shadow-card">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-[#0b1a3a]">Ask a question</h2>
        <button type="button" onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-paper" aria-label="Close">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
        <div>
          <Label htmlFor="ft-title">Title</Label>
          <Input id="ft-title" name="title" required minLength={5} maxLength={160} placeholder="e.g. How do I finish the Quantitative section on time?" />
        </div>
        <div>
          <Label htmlFor="ft-section">Section</Label>
          <Select id="ft-section" name="section" defaultValue={defaultSection ?? "general"}>
            {sections.map((s) => (
              <option key={s} value={s}>
                {SECTION_LABEL[s]}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="mt-4">
        <Label htmlFor="ft-body">Details</Label>
        <Textarea
          id="ft-body"
          name="body"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          placeholder="Explain what you are stuck on. If it is about an MCQ, paste the question and the options."
        />
      </div>
      {isAdmin && (
        <label className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
          <input type="checkbox" name="everyone" className="h-4 w-4 accent-forest-700" />
          Show to HAT and USAT students (announcement)
        </label>
      )}
      {error && <Alert className="mt-4">{error}</Alert>}
      <p className="mt-3 text-xs text-muted">Be kind and stay on topic. Do not share leaked papers or personal phone numbers. Admins remove posts that break these rules.</p>
      <div className="mt-4 flex gap-2">
        <Button type="submit" loading={busy}>
          <Send className="h-4 w-4" aria-hidden /> Post question
        </Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function ReplyForm({ threadId }: { threadId: number }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api(`/forum/threads/${threadId}/posts`, { method: "POST", body: { body } });
      setBody("");
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line/80 bg-surface p-4 shadow-card">
      <Label htmlFor="reply">Your reply</Label>
      <Textarea
        id="reply"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        required
        minLength={2}
        maxLength={5000}
        rows={4}
        placeholder="Help by explaining the steps, not just the answer."
      />
      {error && <Alert className="mt-3">{error}</Alert>}
      <div className="mt-3 flex justify-end">
        <Button type="submit" loading={busy} disabled={body.trim().length < 2}>
          <Send className="h-4 w-4" aria-hidden /> Post reply
        </Button>
      </div>
    </form>
  );
}

/** Admin: stop a student from posting, optionally deleting everything they wrote. */
export function BlockUser({ userId, name }: { userId: string; name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const wipe = f.get("wipe") === "on";
    if (wipe && !window.confirm(`Delete every thread and reply ${name} has posted? This cannot be undone.`)) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await api<{ threads: number; posts: number }>(`/admin/forum/bans/${userId}`, {
        method: "PUT",
        body: { reason: String(f.get("reason") ?? "") || null, delete_posts: wipe },
      });
      setOpen(false);
      setMsg(wipe ? `Blocked. Deleted ${res.threads} threads and ${res.posts} replies.` : "Blocked from posting.");
      router.refresh();
    } catch (err) {
      setMsg(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <span className="inline-flex flex-col items-start gap-1">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
        >
          <ShieldBan className="h-3.5 w-3.5" aria-hidden /> Block
        </button>
        {msg && <span className="text-xs text-muted">{msg}</span>}
      </span>
    );
  }

  return (
    <form onSubmit={submit} className="mt-2 w-full rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-sm">
      <p className="font-semibold text-rose-900">Block {name} from posting</p>
      <p className="mt-0.5 text-xs text-rose-900/80">They can still read the forum. You can unblock them in Admin, Forum.</p>
      <Input name="reason" maxLength={300} placeholder="Reason (only admins see it)" className="mt-2 h-9 text-sm" />
      <label className="mt-2 flex items-center gap-2 text-rose-950">
        <input type="checkbox" name="wipe" className="h-4 w-4 accent-rose-700" />
        Also delete everything they have posted
      </label>
      <div className="mt-3 flex gap-2">
        <Button type="submit" size="sm" variant="danger" loading={busy}>
          Block
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
