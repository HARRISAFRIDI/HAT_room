"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Loader2, Send, Sparkles } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { api, ApiError, errorMessage } from "@/lib/api/client";

type Question = { attempt_id: string; position: number } | { question_id: number };
type Target = Question | "general";
type Status = { general: boolean; question: boolean };
type Chat = { explanation: string | null; turns: { message: string; answer: string }[]; remaining: number };
const OpenQuestion = createContext<((target: Target) => void) | null>(null);

export function AskAI(props: Question) {
  const open = useContext(OpenQuestion);
  return open && (
    <button type="button" onClick={() => open(props)}
      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-forest-200 bg-forest-50 px-3 py-2 text-xs font-bold text-forest-900 hover:bg-forest-100">
      <Sparkles size={15} aria-hidden /> Ask AI
    </button>
  );
}

export function Tutor({ children, practice = false }: { children: ReactNode; practice?: boolean }) {
  const pathname = usePathname();
  const [status, setStatus] = useState<Status>();
  const [target, setTarget] = useState<Target | null>(null);
  useEffect(() => {
    let active = true;
    function refresh() {
      api<Status>("/ai/status", { cache: "no-store" }).then((next) => {
        if (!active) return;
        setStatus(next);
        setTarget(old => old && next[old === "general" ? "general" : "question"] ? old : null);
      }).catch(() => { if (active) setStatus(undefined); });
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("focus", refresh); };
  }, [pathname]);

  return (
    <OpenQuestion.Provider value={status?.question ? setTarget : null}>
      {children}
      {!practice && status?.general && (
        <button type="button" title="Ask HATroom AI" aria-label="Ask HATroom AI" onClick={() => setTarget("general")}
          className="fixed bottom-20 right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-forest-900 text-white shadow-lg ring-2 ring-white transition hover:bg-forest-800 sm:bottom-6 sm:right-6">
          <Sparkles size={22} />
        </button>
      )}
      {target && <ChatPanel target={target} close={() => setTarget(null)} />}
    </OpenQuestion.Provider>
  );
}

function ChatPanel({ target, close }: { target: Target; close: () => void }) {
  const general = target === "general";
  const [chat, setChat] = useState<Chat>();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const end = useRef<HTMLDivElement>(null);
  const body = general ? { mode: "general" } : { mode: "question", ...target };

  useEffect(() => {
    const controller = new AbortController();
    const body = target === "general" ? { mode: "general" } : { mode: "question", ...target };
    api<Chat>("/ai/chat", { method: "POST", body, signal: controller.signal })
      .then(setChat).catch(e => setError(errorMessage(e))).finally(() => setBusy(false));
    return () => controller.abort();
  }, [target]);

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [chat, busy, error]);

  async function send(message: string) {
    if (!message.trim() || busy || !chat?.remaining) return;
    setBusy(true);
    setError("");
    setInput(message);
    try {
      setChat(await api<Chat>("/ai/chat", { method: "POST", body: { ...body, message } }));
      setInput("");
    } catch (e) {
      if (e instanceof ApiError && e.code === "ai_limit") setChat({ ...chat, remaining: 0 });
      if (e instanceof ApiError && e.code === "ai_scope") setChat({ ...chat, remaining: Math.max(0, chat.remaining - 1) });
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  const suggestions = general ? ["Review my last five mocks", "Help me plan revision", "Quiz me on ratios"]
    : ["Explain in simpler words", "Explain my choice", "Show a similar example"];
  return (
    <Dialog open onClose={close} title={general ? "HATroom AI" : "AI question tutor"} className="sm:mr-6">
      <div className="space-y-4 text-sm leading-relaxed [overflow-wrap:anywhere]" aria-live="polite">
        {chat && <p dir="auto" className="whitespace-pre-wrap">{chat.explanation || "What would you like to study today?"}</p>}
        {chat?.turns.map(({ message, answer }, i) => (
          <div key={i} className="space-y-3">
            <p dir="auto" className="ml-auto w-fit max-w-[90%] whitespace-pre-wrap rounded-xl bg-forest-50 px-4 py-2 text-forest-950">{message}</p>
            <p dir="auto" className="whitespace-pre-wrap">{answer}</p>
          </div>
        ))}
        {busy && <p className="flex items-center gap-2 text-muted"><Loader2 size={16} className="animate-spin" />{chat ? "Thinking..." : "Opening tutor..."}</p>}
        {error && <p role="alert" className="text-danger">{error}</p>}
        <div ref={end} />
      </div>
      {chat && <div className="sticky -bottom-4 bg-surface py-3">
        {!busy && chat.remaining > 0 && <div className="mb-3 flex flex-wrap gap-2">
          {suggestions.map(s => <button key={s} onClick={() => send(s)} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold hover:bg-paper">{s}</button>)}
        </div>}
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); void send(input); }}>
          <input aria-label="Ask AI" maxLength={1200} value={input} disabled={busy || !chat.remaining}
            onChange={e => setInput(e.target.value)} placeholder={general ? "Ask about exam preparation" : "Ask a follow-up"}
            className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2" />
          <button aria-label="Send" disabled={busy || !chat.remaining || !input.trim()} className="rounded-lg bg-forest-900 p-3 text-white disabled:opacity-40"><Send size={17} /></button>
        </form>
        <p className="mt-2 text-xs text-muted">{chat.remaining} left today. Resets at midnight PKT. AI can make mistakes.</p>
        <p className="mt-1 text-xs text-muted">Gemini receives your questions and relevant study data. Keep personal details private.</p>
      </div>}
    </Dialog>
  );
}
