"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { api, errorMessage } from "@/lib/api/client";
import type { Announcement } from "@/lib/api/types";

/** Button that opens the form: a new announcement, or a change to an existing one. */
export function AnnouncementForm({ exams, edit }: { exams: string[]; edit?: Announcement }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState(edit?.kind ?? "test_date");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = (name: string) => `an-${edit?.id ?? "new"}-${name}`;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const value = (name: string) => String(f.get(name) ?? "").trim() || null;
    setBusy(true);
    setError(null);
    try {
      await api(edit ? `/admin/announcements/${edit.id}` : "/admin/announcements", {
        method: edit ? "PUT" : "POST",
        body: {
          kind,
          title: value("title") ?? "",
          body: value("body"),
          exam: value("exam"),
          test_date: value("test_date"),
          register_by: value("register_by"),
          link_url: value("link_url"),
          pinned: f.get("pinned") === "on",
          published: f.get("published") === "on",
        },
      });
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function show() {
    setKind(edit?.kind ?? "test_date");
    setError(null);
    setOpen(true);
  }

  return (
    <>
      <Button type="button" onClick={show} variant={edit ? "secondary" : "primary"} size={edit ? "sm" : "md"}>
        {edit ? <Pencil className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
        {edit ? "Edit" : "New announcement"}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={edit ? "Edit announcement" : "New announcement"}>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type" htmlFor={id("kind")}>
              <Select id={id("kind")} value={kind} onChange={(e) => setKind(e.target.value as Announcement["kind"])}>
                <option value="test_date">Test date</option>
                <option value="news">News</option>
              </Select>
            </Field>
            <Field label="Show to" htmlFor={id("exam")}>
              <Select id={id("exam")} name="exam" defaultValue={edit?.exam ?? ""}>
                <option value="">All students</option>
                {exams.map((e) => (
                  <option key={e} value={e}>
                    {e} students
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Title" htmlFor={id("title")}>
            <Input
              id={id("title")}
              name="title"
              required
              minLength={3}
              maxLength={160}
              defaultValue={edit?.title}
              placeholder={kind === "test_date" ? "e.g. USAT test announced" : "e.g. New past papers added"}
            />
          </Field>
          {kind === "test_date" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Test date" htmlFor={id("test_date")}>
                <Input id={id("test_date")} name="test_date" type="date" required defaultValue={edit?.test_date ?? ""} />
              </Field>
              <Field label="Last day to register (optional)" htmlFor={id("register_by")}>
                <Input id={id("register_by")} name="register_by" type="date" defaultValue={edit?.register_by ?? ""} />
              </Field>
            </div>
          )}
          <Field label="Details (optional)" htmlFor={id("body")}>
            <Textarea id={id("body")} name="body" rows={4} maxLength={5000} defaultValue={edit?.body ?? ""} />
          </Field>
          <Field label="Link (optional)" htmlFor={id("link")} hint="For example the official HEC page">
            <Input id={id("link")} name="link_url" type="url" maxLength={500} defaultValue={edit?.link_url ?? ""} placeholder="https://" />
          </Field>
          <div className="space-y-2 text-sm text-ink-soft">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="published" defaultChecked={edit?.published ?? true} className="h-4 w-4 accent-forest-700" />
              Show to students now
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="pinned" defaultChecked={edit?.pinned ?? false} className="h-4 w-4 accent-forest-700" />
              Pin to the top
            </label>
          </div>
          {error && <Alert>{error}</Alert>}
          <div className="flex gap-2">
            <Button type="submit" loading={busy}>
              {edit ? "Save changes" : "Post announcement"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

/** Hide a post from students, or show it again, without opening the form. */
export function VisibilityButton({ a }: { a: Announcement }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const { kind, title, body, exam, test_date, register_by, link_url, pinned } = a;
      await api(`/admin/announcements/${a.id}`, {
        method: "PUT",
        body: { kind, title, body, exam, test_date, register_by, link_url, pinned, published: !a.published },
      });
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <span>
      <Button type="button" variant="secondary" size="sm" loading={busy} onClick={toggle}>
        {a.published ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
        {a.published ? "Hide" : "Show"}
      </Button>
      {error && <span className="ml-2 text-xs text-danger">{error}</span>}
    </span>
  );
}
