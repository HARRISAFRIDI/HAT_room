"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api/client";

export type Config = {
  general: boolean;
  question: boolean;
  free_limit: number;
  premium_limit: number;
  configured: boolean;
};

export function AISettings({ initial, superAdmin }: { initial: Config; superAdmin: boolean }) {
  const [config, setConfig] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  return (
    <form className="space-y-6 rounded-xl border border-line bg-surface p-6" onSubmit={async e => {
      e.preventDefault();
      const form = e.currentTarget;
      const fields = new FormData(form);
      const key = String(fields.get("key") || "").trim();
      setBusy(true);
      setNotice("");
      try {
        setConfig(await api<Config>("/admin/ai", { method: "PUT", body: {
          question: fields.has("question"), general: fields.has("general"),
          free_limit: Number(fields.get("free_limit")), premium_limit: Number(fields.get("premium_limit")),
          ...(key ? { key } : {}),
        } }));
        setNotice(key ? "Gemini key verified and settings saved." : "Settings saved.");
      } catch (error) {
        setNotice(errorMessage(error));
      } finally {
        const field = form.elements.namedItem("key");
        if (field instanceof HTMLInputElement) field.value = "";
        setBusy(false);
      }
    }}>
      <fieldset disabled={busy} className="space-y-4">
        <legend className="font-bold">Assistants</legend>
        {(["question", "general"] as const).map(mode => (
          <label key={mode} className="flex items-center gap-3">
            <input type="checkbox" name={mode} defaultChecked={config[mode]} className="size-5 accent-forest-900" />
            {mode === "question" ? "MCQ explanations and follow-ups" : "General study assistant"}
          </label>
        ))}
        <div className="grid grid-cols-2 gap-4 border-t border-line pt-5">
          {(["free_limit", "premium_limit"] as const).map(name => (
            <label key={name} className="text-sm font-bold">{name === "free_limit" ? "Free" : "Premium"} requests per day
              <input className="mt-2 w-full rounded-md border border-line p-2 font-normal" type="number" name={name}
                min={1} max={10000} required defaultValue={config[name]} />
            </label>
          ))}
        </div>
        <p className="text-sm text-muted">Both assistants share the daily limit. Cached explanations are free. Limits reset at midnight Pakistan time.</p>
        <div className="border-t border-line pt-5">
          <p className="font-bold">Gemini API key / {config.configured ? "Configured" : "Missing"}</p>
          {superAdmin ? <>
            <input name="key" type="password" aria-label="New Gemini API key" autoComplete="new-password"
              placeholder="Paste a new Gemini key" className="my-2 w-full rounded-md border border-line p-3" />
            <p className="text-sm text-muted">Leave blank to keep the current key. New keys are tested before saving.</p>
          </> : <p className="text-sm text-muted">Only a super admin can replace the key.</p>}
        </div>
      </fieldset>
      <Button type="submit" loading={busy}>Save settings</Button>
      <p role="status" className="text-sm font-semibold">{notice}</p>
    </form>
  );
}
