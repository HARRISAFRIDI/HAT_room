"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Copy, ImageUp, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/form";
import { api, errorMessage } from "@/lib/api/client";

const MAX_SIDE = 1600;

/** Phone screenshots are large; shrink them in the browser before upload. */
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 900_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ?? file;
  } catch {
    return file;
  }
}

export function CopyNumber({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          /* clipboard blocked: the number is still on screen */
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-forest-600 hover:text-forest-800"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      {copied ? "Copied" : "Copy number"}
    </button>
  );
}

export function PaymentForm({ price }: { price: number }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [tid, setTid] = useState("");
  const [sender, setSender] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function pick(f: File | null) {
    setError(null);
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Attach the screenshot of your payment first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const blob = await shrink(file);
      const fd = new FormData();
      fd.append("expected_price", String(price));
      fd.append("receipt", blob, blob === file ? file.name : "receipt.jpg");
      if (tid.trim()) fd.append("transaction_ref", tid.trim());
      if (sender.trim()) fd.append("sender_number", sender.trim());
      await api("/premium/requests", { method: "POST", body: fd });
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label
        htmlFor="receipt"
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition-colors hover:border-forest-600 hover:bg-forest-50/40 focus-within:border-forest-600"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file
          <img src={preview} alt="Your payment screenshot" className="max-h-64 rounded-lg object-contain shadow-sm" />
        ) : (
          <>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-forest-700 shadow-sm">
              <ImageUp className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-sm font-semibold text-slate-800">Choose the screenshot of your Rs {price} payment</span>
            <span className="text-xs text-slate-500">Upload a JPG, PNG or WebP showing the successful payment.</span>
          </>
        )}
        <input
          id="receipt"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
        />
      </label>
      {file && (
        <p className="-mt-2 text-xs text-slate-500">
          {file.name} ·{" "}
          <button type="button" className="font-semibold text-forest-700 hover:underline" onClick={() => pick(null)}>
            Choose another
          </button>
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Transaction ID (TID)" htmlFor="tid" hint="Printed on the receipt. Helps us find your payment.">
          <Input id="tid" value={tid} maxLength={64} onChange={(e) => setTid(e.target.value)} placeholder="e.g. 41234567890" />
        </Field>
        <Field label="Number you paid from" htmlFor="sender" hint="Optional">
          <Input id="sender" inputMode="tel" value={sender} maxLength={30} onChange={(e) => setSender(e.target.value)} placeholder="03xx xxxxxxx" />
        </Field>
      </div>

      {error && <Alert>{error}</Alert>}
      <Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto">
        <Send className="h-4 w-4" aria-hidden /> Send receipt for checking
      </Button>
    </form>
  );
}
