"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { api, errorMessage } from "@/lib/api/client";

export interface AdminLesson {
  id: number;
  title: string;
  summary: string | null;
  exam: string | null;
  category: string | null;
  category_name: string | null;
  subject_id: number | null;
  subject: string | null;
  minutes: number;
  status: "draft" | "published";
  sort_order: number;
  blocks: number;
  source_name: string | null;
  updated_at: string;
}

function scopeBody(v: string): { category: string | null; exam?: string | null } {
  if (v.startsWith("cat:")) return { category: v.slice(4) };
  if (v.startsWith("exam:")) return { category: null, exam: v.slice(5) };
  return { category: null, exam: null };
}

export function LessonEditForm({
  lesson,
  subjects,
  categories,
}: {
  lesson: AdminLesson;
  subjects: { id: number; name: string }[];
  categories: { code: string; name: string; exam: string }[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setMsg(null);
    try {
      await api(`/admin/lessons/${lesson.id}`, {
        method: "PATCH",
        body: {
          title: f.get("title"),
          summary: f.get("summary") || null,
          // "cat:USAT-COM" = one category; "exam:USAT" = every category of a test; "" = everyone.
          ...scopeBody(String(f.get("scope") ?? "")),
          subject_id: f.get("subject_id") ? Number(f.get("subject_id")) : null,
          sort_order: Number(f.get("sort_order") || 0),
        },
      });
      setMsg({ ok: true, text: "Lesson saved." });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {msg && <Alert tone={msg.ok ? "success" : "danger"}>{msg.text}</Alert>}
      <Field label="Title" htmlFor="title">
        <Input id="title" name="title" required minLength={2} maxLength={200} defaultValue={lesson.title} />
      </Field>
      <Field label="Summary" htmlFor="summary" hint="One or two lines shown on the lesson card.">
        <Textarea id="summary" name="summary" rows={3} maxLength={1000} defaultValue={lesson.summary ?? ""} />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Shown to" htmlFor="scope" hint="Only students of this category see the lesson.">
          <Select
            id="scope"
            name="scope"
            defaultValue={lesson.category ? `cat:${lesson.category}` : lesson.exam ? `exam:${lesson.exam}` : ""}
          >
            {[...new Set(categories.map((c) => c.exam))].map((ex) => (
              <optgroup key={ex} label={ex}>
                {categories
                  .filter((c) => c.exam === ex)
                  .map((c) => (
                    <option key={c.code} value={`cat:${c.code}`}>
                      {c.name}
                    </option>
                  ))}
                <option value={`exam:${ex}`}>Every {ex} category</option>
              </optgroup>
            ))}
            <option value="">Every category of HAT and USAT</option>
          </Select>
        </Field>
        <Field label="Order" htmlFor="sort_order" hint="Lower comes first.">
          <Input id="sort_order" name="sort_order" type="number" min={0} max={32000} defaultValue={lesson.sort_order} />
        </Field>
      </div>
      <Field label="Subject" htmlFor="subject_id" hint="Students only see a lesson if its subject is in their category.">
        <Select id="subject_id" name="subject_id" defaultValue={lesson.subject_id ?? ""}>
          <option value="">General tips &amp; strategy (every category)</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </Select>
      </Field>
      <Button type="submit" loading={busy}>
        Save lesson
      </Button>
    </form>
  );
}
