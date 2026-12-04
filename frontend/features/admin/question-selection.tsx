"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Archive, CheckCircle2, Rocket, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api/client";

interface Ctx {
  ids: number[];
  selected: Set<number>;
  toggle: (id: number) => void;
  setAll: (on: boolean) => void;
}

const SelectionCtx = createContext<Ctx | null>(null);

function useSelection() {
  const ctx = useContext(SelectionCtx);
  if (!ctx) throw new Error("Question selection used outside its provider");
  return ctx;
}

/** Lets the admin tick several questions on the page and change them together. */
export function QuestionSelection({ ids, children }: { ids: number[]; children: ReactNode }) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const toggle = (id: number) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const setAll = (on: boolean) => setSelected(on ? new Set(ids) : new Set());
  // Rows that left the page (after a refresh) drop out of the selection.
  const visible = new Set([...selected].filter((id) => ids.includes(id)));
  return (
    <SelectionCtx.Provider value={{ ids, selected: visible, toggle, setAll }}>
      <SelectionBar />
      {children}
    </SelectionCtx.Provider>
  );
}

export function SelectAllBox() {
  const { ids, selected, setAll } = useSelection();
  const all = ids.length > 0 && selected.size === ids.length;
  return (
    <input
      type="checkbox"
      checked={all}
      ref={(el) => {
        if (el) el.indeterminate = selected.size > 0 && !all;
      }}
      onChange={(e) => setAll(e.target.checked)}
      className="h-4 w-4 cursor-pointer accent-[#1e5fd6]"
      aria-label="Select every question on this page"
    />
  );
}

export function RowBox({ id }: { id: number }) {
  const { selected, toggle } = useSelection();
  return (
    <input
      type="checkbox"
      checked={selected.has(id)}
      onChange={() => toggle(id)}
      className="h-4 w-4 cursor-pointer accent-[#1e5fd6]"
      aria-label={`Select question ${id}`}
    />
  );
}

function SelectionBar() {
  const router = useRouter();
  const { selected, setAll } = useSelection();
  const [busy, setBusy] = useState<"published" | "archived" | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function apply(status: "published" | "archived") {
    const ids = [...selected];
    if (status === "archived" && !window.confirm(`Archive ${ids.length} question${ids.length === 1 ? "" : "s"}? Students will stop seeing them.`)) return;
    setBusy(status);
    setMsg(null);
    try {
      const r = await api<{ updated: number }>("/admin/questions/bulk-status", { method: "POST", body: { ids, status } });
      setMsg({ ok: true, text: `${status === "published" ? "Published" : "Archived"} ${r.updated} question${r.updated === 1 ? "" : "s"}.` });
      setAll(false);
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: errorMessage(e) });
    } finally {
      setBusy(null);
    }
  }

  if (selected.size === 0 && !msg) return null;
  return (
    <div className="sticky top-16 z-20 mb-3 flex flex-wrap items-center gap-2 rounded-2xl hero-navy px-4 py-3 text-sm text-white md:top-3" role="region" aria-label="Selected questions">
      {selected.size > 0 ? (
        <>
          <span className="tabular font-bold">{selected.size} selected</span>
          <span className="flex-1" />
          <Button size="sm" onClick={() => apply("published")} loading={busy === "published"} disabled={busy !== null}>
            <Rocket className="h-4 w-4" aria-hidden /> Publish selected
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => apply("archived")}
            loading={busy === "archived"}
            disabled={busy !== null}
          >
            <Archive className="h-4 w-4" aria-hidden /> Archive
          </Button>
          <button
            type="button"
            onClick={() => setAll(false)}
            className="inline-flex h-8 items-center gap-1 rounded-lg px-2 font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden /> Clear
          </button>
        </>
      ) : (
        msg && (
          <>
            <span className={msg.ok ? "inline-flex items-center gap-1.5 font-semibold" : "font-semibold text-rose-200"}>
              {msg.ok && <CheckCircle2 className="h-4 w-4 text-emerald-300" aria-hidden />} {msg.text}
            </span>
            <span className="flex-1" />
            <button type="button" onClick={() => setMsg(null)} className="rounded-lg p-1 text-slate-300 hover:bg-white/10" aria-label="Dismiss">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </>
        )
      )}
    </div>
  );
}
