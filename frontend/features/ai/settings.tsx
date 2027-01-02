"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api/client";
import { themes, themeChanged, type Theme } from "./themes";
import styles from "./tutor.module.css";

export type Config = {
  theme: Theme;
  general: boolean;
  question: boolean;
  free_limit: number;
  premium_limit: number;
  configured: boolean;
  keys?: { id: string; suffix: string | null }[];
};

export function AISettings({ initial, superAdmin }: { initial: Config; superAdmin: boolean }) {
  const [config, setConfig] = useState(initial);
  const [theme, setTheme] = useState<Theme>(initial.theme ?? "lagoon");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function changeKey(id?: string, key?: string) {
    setBusy(true);
    setNotice("");
    try {
      const updated = id
        ? await api<Config>(`/admin/ai/keys/${id}`, { method: "DELETE" })
        : await api<Config>("/admin/ai/keys", { method: "POST", body: { key } });
      setConfig(updated);
      setNotice(id ? "Key removed." : "Gemini key verified and added.");
    } catch (error) {
      setNotice(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <section className="space-y-4 rounded-xl border border-line bg-surface p-6">
        <h2 className="font-bold">Gemini API keys</h2>
        {superAdmin ? <>
          <p className="text-sm text-muted">HatBot tries keys in order. If a key expires or reaches its quota, the next working key becomes primary.</p>
          <ol className="divide-y divide-line">
            {config.keys?.map(({ id, suffix }, index) => (
              <li key={id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                <span className="font-semibold">{index === 0 ? "Primary" : `Backup ${index}`}</span>
                <code className="mr-auto">{suffix ? `****${suffix}` : "Unreadable"}</code>
                {(config.keys?.length ?? 0) > 1 && <Button size="sm" variant="ghost" className="text-danger"
                  disabled={busy} onClick={() => {
                    if (window.confirm(suffix ? `Remove the Gemini key ending in ${suffix}?` : "Remove this unreadable key?")) void changeKey(id);
                  }}>Remove</Button>}
              </li>
            ))}
          </ol>
          <form className="flex flex-wrap gap-2" onSubmit={event => {
            event.preventDefault();
            const form = event.currentTarget;
            const value = String(new FormData(form).get("key")).trim();
            form.reset();
            void changeKey(undefined, value);
          }}>
            <input name="key" type="password" aria-label="New Gemini API key" autoComplete="new-password"
              required minLength={20} maxLength={256} disabled={busy} placeholder="Paste a Gemini key"
              className="min-w-0 flex-1 basis-56 rounded-md border border-line px-3 py-2" />
            <Button type="submit" disabled={busy}>Verify and add key</Button>
          </form>
        </> : <p className="text-sm text-muted">{config.configured ? "Gemini is configured." : "No Gemini key configured."} Only super admins can manage keys.</p>}
      </section>
      <p role="status" className="text-sm font-semibold empty:hidden">{busy ? "Saving..." : notice}</p>
      <form className="space-y-6 rounded-xl border border-line bg-surface p-6" onSubmit={async e => {
        e.preventDefault();
        const form = e.currentTarget;
        const fields = new FormData(form);
        setBusy(true);
        setNotice("");
        try {
          setConfig(await api<Config>("/admin/ai", { method: "PUT", body: {
            theme,
            question: fields.has("question"), general: fields.has("general"),
            free_limit: Number(fields.get("free_limit")), premium_limit: Number(fields.get("premium_limit")),
          } }));
          window.dispatchEvent(new Event(themeChanged));
          setNotice("Settings saved.");
        } catch (error) {
          setNotice(errorMessage(error));
        } finally {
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
        </fieldset>
        <fieldset disabled={busy} className="min-w-0 space-y-4">
          <legend className="font-bold">HatBot chat theme</legend>
          <p className="text-sm text-muted">Select a palette to preview it. Save settings to apply it for everyone.</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(Object.keys(themes) as Theme[]).map(id => (
              <label key={id} style={themes[id].style}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-line p-2 text-sm font-semibold has-checked:border-(--bot-accent) has-checked:bg-(--bot-tint)">
                <input type="radio" name="theme" value={id} checked={theme === id} onChange={() => { setTheme(id); setNotice(""); }}
                  className="accent-(--bot-accent)" />
                <span aria-hidden className="size-6 rounded-full [background:var(--bot-wallpaper)] ring-2 ring-(--bot-accent)" />
                {themes[id].name}
              </label>
            ))}
          </div>
          <div style={themes[theme].style} aria-label="Chat preview" role="group"
            className="space-y-3 rounded-2xl p-5 text-sm text-slate-900 [background:var(--bot-wallpaper)]">
            <p className={styles.reply}>What shall we study today?</p>
            <p className={styles.prompt}>Quiz me on ratios.</p>
            <p className={styles.reply}>If 3 pens cost Rs 60, how much do 5 pens cost?</p>
          </div>
        </fieldset>
        <Button type="submit" disabled={busy}>Save settings</Button>
      </form>
    </>
  );
}
