"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import hatbot from "./hatbot.webp";
import { usePathname } from "next/navigation";
import { ArrowDown, Loader2, Send, X } from "lucide-react";
import { streamChat, type Chat } from "./stream";
import { api, ApiError, errorMessage } from "@/lib/api/client";

type Question = { attempt_id: string; position: number } | { question_id: number };
type Target = Question | "general";
type Status = { general: boolean; question: boolean };
const OpenQuestion = createContext<((target: Target) => void) | null>(null);

function HatBotIcon({ size }: { size: number }) {
  return <Image src={hatbot} alt="" width={size} height={size} className="shrink-0 rounded-full" />;
}

export function AskAI(props: Question) {
  const open = useContext(OpenQuestion);
  return open && (
    <button type="button" onClick={() => open(props)}
      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-forest-200 bg-forest-50 px-3 py-2 text-xs font-bold text-forest-900 hover:bg-forest-100">
      <HatBotIcon size={18} /> Ask HatBot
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
        <button type="button" title="Open HatBot Assistant" aria-label="Open HatBot Assistant" onClick={() => setTarget("general")}
          className="fixed bottom-20 right-4 z-30 grid size-12 place-items-center rounded-full transition-transform motion-safe:hover:scale-105 sm:bottom-6 sm:right-6">
          <span className="rounded-full shadow-lg ring-2 ring-white"><HatBotIcon size={40} /></span>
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
  const [pending, setPending] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [paused, setPaused] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const messages = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);
  const lastScroll = useRef(0);
  const following = useRef(true);

  function follow(enabled: boolean) {
    following.current = enabled;
    setPaused(!enabled);
  }

  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const request = new AbortController();
    controller.current = request;
    const body = target === "general" ? { mode: "general" } : { mode: "question", ...target };
    streamChat(body, request.signal, setDraft)
      .then(result => { if (!request.signal.aborted) setChat(result); })
      .catch(e => { if (!request.signal.aborted) setError(errorMessage(e)); })
      .finally(() => {
        if (!request.signal.aborted) {
          setDraft("");
          setBusy(false);
        }
      });
    return () => {
      controller.current?.abort();
      modal.close();
    };
  }, [target]);

  // Ease toward the bottom even when several chunks arrive in the same frame.
  useEffect(() => {
    const box = messages.current;
    if (!box || paused) return;
    let frame = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function step() {
      if (!box || !following.current) return;
      const gap = box.scrollHeight - box.clientHeight - box.scrollTop;
      if (gap <= 0) return;
      box.scrollTop += reduced ? gap : Math.min(gap, Math.max(1, gap * 0.095));
      if (gap > 1 && !reduced) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [draft, chat, paused, busy, error, pending]);

  async function send(message: string) {
    if (!message.trim() || busy || !chat?.remaining) return;
    const request = new AbortController();
    controller.current = request;
    setBusy(true);
    setError("");
    setInput("");
    follow(true);
    setPending(message);
    const body = general ? { mode: "general" } : { mode: "question", ...target };
    try {
      setChat(await streamChat({ ...body, message }, request.signal, setDraft));
    } catch (e) {
      if (request.signal.aborted) return;
      if (e instanceof ApiError && e.code === "ai_limit") setChat({ ...chat, remaining: 0 });
      if (e instanceof ApiError && e.code === "ai_scope") setChat({ ...chat, remaining: Math.max(0, chat.remaining - 1) });
      setInput(message);
      setError(errorMessage(e));
    } finally {
      setPending("");
      setDraft("");
      setBusy(false);
    }
  }

  const suggestions = general ? ["Review my last five mocks", "Plan my revision", "Quiz me on ratios"]
    : ["Simplify this", "Explain my choice", "Show a similar example"];
  const promptStyle = "ml-auto w-fit max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-forest-900 px-4 py-2.5 text-white";
  const answerStyle = "whitespace-pre-wrap rounded-2xl rounded-tl-sm border border-slate-200/80 bg-white px-4 py-3.5 text-ink-soft shadow-sm";

  return (
    <dialog ref={dialog} onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}
      aria-labelledby="tutor-title"
      className="m-auto h-[min(740px,94dvh)] max-h-[96dvh] w-[calc(100%-1rem)] max-w-lg overflow-hidden rounded-3xl bg-paper p-0 text-ink shadow-2xl backdrop:bg-slate-950/35 sm:mr-6 sm:h-[min(760px,90dvh)]">
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-3 bg-[#112749] px-5 py-4 text-white">
          <HatBotIcon size={36} />
          <div className="flex-1">
            <h2 id="tutor-title" className="font-bold tracking-tight text-white!">HatBot Assistant</h2>
            <p className="mt-0.5 text-xs text-blue-100">{general ? "Study help and mock test insights" : "Step-by-step explanations"}</p>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="rounded-full p-2 hover:bg-white/15"><X size={20} /></button>
        </header>
        <div className="relative min-h-0 flex-1">
          <div ref={messages} tabIndex={0} aria-label="Conversation"
            onScroll={e => {
              const box = e.currentTarget;
              const gap = box.scrollHeight - box.clientHeight - box.scrollTop;
              if (gap < 4) follow(true);
              else if (box.scrollTop < lastScroll.current - 1) follow(false);
              lastScroll.current = box.scrollTop;
            }}
            className="h-full space-y-4 overflow-y-auto overscroll-contain bg-gradient-to-b from-[#e7effb] to-[#f4f7fc] px-4 py-5 text-[15px] leading-7 [overflow-anchor:none] [overflow-wrap:anywhere] sm:px-5">
            {chat && general && !chat.turns.length && !pending && (
              <div className="px-1 pt-5">
                <p className="text-xl font-bold tracking-tight">What would you like to study?</p>
                <p className="mt-1 text-sm leading-6 text-muted">Ask about a topic, practise a skill or review your recent mock tests.</p>
              </div>
            )}
            {chat?.explanation && <p dir="auto" className={answerStyle}>{chat.explanation}</p>}
            {chat?.turns.map(({ message, answer }, i) => (
              <div key={i} className="space-y-4">
                <p dir="auto" className={promptStyle}>{message}</p>
                <p dir="auto" className={answerStyle}>{answer}</p>
              </div>
            ))}
            {pending && <p className={promptStyle} dir="auto">{pending}</p>}
            {busy && (draft ? <p dir="auto" className={answerStyle}>{draft}<span aria-hidden className="ml-1 inline-block h-4 w-0.5 bg-forest-900 align-middle motion-safe:animate-pulse" /></p>
              : <p className="flex items-center gap-2 text-sm text-muted"><Loader2 size={16} className="motion-safe:animate-spin" />{pending ? "Thinking..." : "Opening HatBot..."}</p>)}
            {error && <p role="alert" className="rounded-xl bg-white p-3 text-sm text-danger">{error}</p>}
            {!busy && !!chat?.remaining && <div className="flex flex-wrap gap-2">
              {suggestions.map(s => <button key={s} onClick={() => send(s)} className="rounded-full border border-forest-100 bg-white px-3.5 py-2 text-xs font-semibold text-forest-800 transition hover:bg-forest-50">{s}</button>)}
            </div>}
          </div>
          {paused && <button onClick={() => follow(true)} className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white shadow-lg"><ArrowDown size={14} />Latest</button>}
        </div>
        <footer className="border-t border-line bg-white px-4 py-3 sm:px-5">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs text-muted" role="status">
            <span>{busy ? draft ? "Writing answer..." : "Connecting..." : chat ? chat.remaining + " left today" : "HatBot unavailable"}</span>
            <span>Resets at midnight PKT</span>
          </div>
          <form className="flex items-end gap-2 rounded-2xl border border-line-strong bg-slate-50 p-1.5 focus-within:border-forest-600 focus-within:ring-2 focus-within:ring-forest-100"
            onSubmit={e => { e.preventDefault(); void send(input); }}>
            <textarea aria-label="Ask HatBot" rows={1} maxLength={1200} value={input} disabled={busy || !chat?.remaining}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              onChange={e => setInput(e.target.value)} placeholder={general ? "Ask about exam preparation" : "Ask a follow-up"}
              className="max-h-28 min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-base outline-none [field-sizing:content]" />
            <button aria-label="Send" disabled={busy || !chat?.remaining || !input.trim()} className="grid size-10 shrink-0 place-items-center rounded-xl bg-forest-900 text-white hover:bg-forest-800 disabled:opacity-40"><Send size={17} /></button>
          </form>
          <p className="mt-2 text-[11px] leading-4 text-muted">Gemini uses your questions and relevant study data. Admins can review chats. Check answers and keep personal details private.</p>
        </footer>
      </div>
    </dialog>
  );
}
