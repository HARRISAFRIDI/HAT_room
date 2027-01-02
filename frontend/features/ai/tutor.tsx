"use client";

import { createContext, memo, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { themes, themeChanged, type Theme } from "./themes";
import styles from "./tutor.module.css";
import hatbot from "./hatbot.webp";
import { usePathname } from "next/navigation";
import { ArrowDown, ArrowUp, ArrowUpRight, CalendarDays, ChartNoAxesCombined, ListChecks, Sparkles, X } from "lucide-react";
import { streamChat, type Chat } from "./stream";
import { api, ApiError, errorMessage } from "@/lib/api/client";

type Question = { attempt_id: string; position: number } | { question_id: number };
const labels = {
  readiness: "Check my readiness",
  mistakes: "Analyze my mistakes",
  plan: "Optimize my plan",
  lesson: "Simplify this lesson",
};
type Study = { action: "readiness" | "mistakes" | "plan" } | { action: "lesson"; lesson_id: number };
type Target = Question | Study | "general";

function chatBody(target: Target) {
  if (target === "general") return { mode: "general" };
  return { mode: "action" in target ? "general" : "question", ...target };
}

const OpenStudy = createContext<((target: Study) => void) | null>(null);
const ChatTheme = createContext<Theme>("lagoon");
type Status = { theme: Theme; general: boolean; question: boolean };
const OpenQuestion = createContext<((target: Target) => void) | null>(null);

const HatBotIcon = memo(function HatBotIcon({ size }: { size: number }) {
  return <Image src={hatbot} alt="" width={size} height={size} className="shrink-0 rounded-full" />;
});

const studentActions = [
  { label: "Review my last five mocks", Icon: ChartNoAxesCombined },
  { label: "Plan my revision", Icon: CalendarDays },
  { label: "Quiz me on ratios", Icon: ListChecks },
];

const adminActions = [
  { label: "Which subjects need topic labels?", Icon: ChartNoAxesCombined },
  { label: "Check USAT-E inventory against the blueprint", Icon: ListChecks },
  { label: "How should I review a flagged MCQ?", Icon: Sparkles },
];

function lessonText(text: string) {
  return text.split(/(^(?:Trick|Note to remember|Analogy)$|\*\*[^*\n]+\*\*)/gm).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-extrabold text-(--bot-ink)">
        {part.startsWith("**") ? part.slice(2, -2) : part}
      </strong>
    ) : part
  );
}

const Reply = memo(function Reply({ children }: { children: ReactNode }) {
  return (
    <div className={styles.reply}>
      <p dir="auto" className="whitespace-pre-wrap [unicode-bidi:plaintext]">{typeof children === "string" ? lessonText(children) : children}</p>
    </div>
  );
});

// Only the draft changes as tokens arrive. Keep prior replies out of that render path.
const History = memo(function History({ chat }: { chat: Chat }) {
  return (
    <>
      {chat.explanation && <Reply>{chat.explanation}</Reply>}
      {chat.turns.map(({ message, answer }, i) => (
        <div key={i} className="space-y-4">
          <p dir="auto" className={styles.prompt}>{message}</p>
          <Reply>{answer}</Reply>
        </div>
      ))}
    </>
  );
});

export function StudyAI(props: Study) {
  const theme = useContext(ChatTheme);
  const open = useContext(OpenStudy);
  return open && (
    <button style={themes[theme].style} type="button" onClick={() => open(props)}
      className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-(--bot-accent) bg-(--bot-tint) px-3 py-2 text-xs font-bold text-(--bot-ink) hover:bg-white">
      <Sparkles size={16} aria-hidden /> {labels[props.action]}
    </button>
  );
}

export function AskAI(props: Question) {
  const theme = useContext(ChatTheme);
  const open = useContext(OpenQuestion);
  return open && (
    <button style={themes[theme].style} type="button" onClick={() => open(props)}
      className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-(--bot-accent) bg-(--bot-tint) px-3 py-2 text-xs font-bold text-(--bot-ink) hover:bg-white">
      <HatBotIcon size={18} /> Explain with HatBot
    </button>
  );
}

export function Tutor({ children, practice = false, admin = false }: { children: ReactNode; practice?: boolean; admin?: boolean }) {
  const pathname = usePathname();
  const [status, setStatus] = useState<Status>();
  const [target, setTarget] = useState<Target | null>(null);
  useEffect(() => {
    let active = true;
    function refresh() {
      api<Status>("/ai/status", { cache: "no-store" }).then((next) => {
        if (!active) return;
        setStatus(next);
        setTarget(old => old && next[old === "general" || "action" in old ? "general" : "question"] ? old : null);
      }).catch(() => { if (active) setStatus(undefined); });
    }
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener(themeChanged, refresh);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
      window.removeEventListener(themeChanged, refresh);
    };
  }, [pathname]);

  return (
    <ChatTheme.Provider value={status?.theme ?? "lagoon"}>
      <OpenQuestion.Provider value={status?.question ? setTarget : null}>
        <OpenStudy.Provider value={!practice && status?.general ? setTarget : null}>
          {children}
        </OpenStudy.Provider>
        {!practice && status?.general && (
          <button type="button" title="Open HatBot Assistant" aria-label="Open HatBot Assistant" onClick={() => setTarget("general")}
            className="fixed bottom-20 right-4 z-30 grid size-12 place-items-center rounded-full transition-transform motion-safe:hover:scale-105 sm:bottom-6 sm:right-6">
            <span style={themes[status.theme ?? "lagoon"].style} className={styles.beacon}><HatBotIcon size={40} /></span>
          </button>
        )}
        {target && <ChatPanel admin={admin} target={target} close={() => setTarget(null)} />}
      </OpenQuestion.Provider>
    </ChatTheme.Provider>
  );
}

type SavedTurn = Chat["turns"][number] & { id: number };

function PreviousChats({ session }: { session: string }) {
  const [items, setItems] = useState<SavedTurn[]>([]);
  const [cursor, setCursor] = useState<number>();
  const [more, setMore] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const request = new AbortController();
    const before = cursor ? `&before=${cursor}` : "";
    api<{ items: SavedTurn[]; more: boolean }>(`/ai/history?session_id=${session}${before}`, {
      signal: request.signal, cache: "no-store",
    }).then(page => {
      if (request.signal.aborted) return;
      setItems(prev => [...prev, ...page.items]);
      setMore(page.more);
    }).catch(e => {
      if (!request.signal.aborted) setError(errorMessage(e));
    }).finally(() => {
      if (!request.signal.aborted) setLoading(false);
    });
    return () => request.abort();
  }, [session, cursor]);
  return (
    <section aria-label="Previous chats" className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 text-sm [overflow-wrap:anywhere]">
      <p className="text-xs text-(--bot-ink)">Previous chats · Newest first · Read only</p>
      {items.map(item => (
        <details key={item.id} className="rounded-xl bg-white/80 p-4">
          <summary dir="auto" className="cursor-pointer font-semibold">{item.message}</summary>
          <div className="mt-3"><Reply>{item.answer}</Reply></div>
        </details>
      ))}
      {loading ? <p role="status">Loading history…</p> : error ? <p role="alert">{error}</p>
        : !items.length ? <p>No previous chats yet.</p>
        : more && <button className="min-h-11 font-bold text-(--bot-ink)" onClick={() => {
          setLoading(true);
          setCursor(items[items.length - 1].id);
        }}>Show older messages</button>}
    </section>
  );
}

function ChatPanel({ target, close, admin }: { target: Target; close: () => void; admin: boolean }) {
  const [session] = useState(() => crypto.randomUUID());
  const [showHistory, setShowHistory] = useState(false);
  const actions = admin ? adminActions : studentActions;
  const general = target === "general";
  const study = !general && "action" in target ? target.action : null;
  const [chat, setChat] = useState<Chat>();
  const [input, setInput] = useState("");
  const [pending, setPending] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [paused, setPaused] = useState(false);
  const theme = useContext(ChatTheme);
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
    const body = chatBody(target);
    streamChat({ ...body, session_id: session }, request.signal, setDraft)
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
  }, [target, session]);

  // Ease toward the bottom even when several chunks arrive in the same frame.
  useEffect(() => {
    const box = messages.current;
    if (!box || paused || (general && !pending && !chat?.turns.length)) return;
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
  }, [draft, chat, paused, busy, error, pending, general]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    if (general && /^(?:can you |could you )?(?:please )?(?:(?:show|give|open|display|view)(?: me)? )?(?:my |the )?(?:(?:previous |past |old |last )?(?:chat )?history|(?:previous|past|old|last) (?:chats?|conversations?|messages?))(?: please)?[?.!]*$/i.test(message)) {
      setInput("");
      setShowHistory(true);
      return;
    }
    if (!chat?.remaining) return;
    const request = new AbortController();
    controller.current = request;
    setBusy(true);
    setError("");
    setInput("");
    follow(true);
    setPending(message);
    const body = chatBody(target);
    try {
      setChat(await streamChat({ ...body, session_id: session, message }, request.signal, setDraft));
    } catch (e) {
      if (request.signal.aborted) return;
      if (e instanceof ApiError && e.code === "ai_limit") setChat({ ...chat, remaining: 0 });
      if (e instanceof ApiError && e.code === "ai_scope") setChat({ ...chat, remaining: Math.max(0, chat.remaining - 1) });
      setInput(text);
      setError(errorMessage(e));
    } finally {
      setPending("");
      setDraft("");
      setBusy(false);
    }
  }

  const welcome = general && chat && !chat.turns.length && !pending;
  const suggestions = general ? actions.map(action => action.label)
    : study ? ["Explain more simply", study === "lesson" ? "Quiz me on this lesson" : "What should I practise first?"]
    : ["Simplify this", "Explain my choice", "Show a similar example"];
  const disabled = busy || !chat?.remaining;

  return (
    <dialog style={themes[theme].style} ref={dialog} onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}
      aria-labelledby="tutor-title"
      className="m-auto h-[min(740px,96dvh)] max-h-[96dvh] w-[calc(100%-1rem)] max-w-lg overflow-hidden rounded-[28px] border border-white/80 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-[#1c1439]/35 backdrop:backdrop-blur-[2px] sm:mr-6 sm:h-[min(780px,92dvh)]">
      <div className="flex h-full flex-col [background:var(--bot-wallpaper)]">
        <header className="flex shrink-0 items-center gap-3 border-b border-white bg-white/55 px-4 py-3 shadow-[0_2px_18px_#5035850a] backdrop-blur-xl sm:px-5">
          <HatBotIcon size={40} />
          <div className="flex-1">
            <h2 id="tutor-title" className="text-lg font-extrabold tracking-tight text-slate-900!">HatBot Assistant</h2>
            <p className="text-xs text-slate-900">{admin ? "Admin assistant · Read only" : study ? labels[study] : general ? "Your HAT & USAT study partner" : "Step-by-step explanations"}</p>
          </div>
          {general && <button type="button" disabled={busy} aria-pressed={showHistory}
            onClick={() => setShowHistory(value => !value)}
            className="min-h-11 rounded-full px-2 text-xs font-bold text-(--bot-ink) hover:bg-white disabled:opacity-50">
            {showHistory ? "Back to chat" : "History"}
          </button>}
          <button type="button" onClick={close} aria-label="Close" className="grid size-11 place-items-center rounded-full text-slate-900 hover:bg-white"><X size={20} /></button>
        </header>
        {showHistory && <PreviousChats session={session} />}
        <div hidden={showHistory} className="relative min-h-0 flex-1">
          <div ref={messages} tabIndex={0} aria-label="Conversation"
            onScroll={e => {
              const box = e.currentTarget;
              const gap = box.scrollHeight - box.clientHeight - box.scrollTop;
              if (gap < 4) follow(true);
              else if (box.scrollTop < lastScroll.current - 1) follow(false);
              lastScroll.current = box.scrollTop;
            }}
            className="h-full space-y-5 overflow-y-auto overscroll-contain px-4 py-5 text-[15px] leading-7 [overflow-anchor:none] [overflow-wrap:anywhere] sm:px-5">
            {welcome && (
              <section className="flex min-h-full flex-col justify-center">
                <div className="relative mx-auto mb-4 rounded-full shadow-xl shadow-(--bot-tint)">
                  <HatBotIcon size={76} />
                  <span aria-hidden className="absolute -inset-x-7 inset-y-5 -rotate-12 rounded-[100%] border border-(--bot-accent)/50" />
                </div>
                <h3 className="text-center text-2xl font-extrabold tracking-tight text-slate-900!">{admin ? "What needs review?" : "What shall we study?"}</h3>
                <p className="mx-auto mt-1 max-w-xs text-center text-sm leading-6 text-slate-900">{admin ? "Type “Review #123” to check a question’s subject, choices and answer key." : "Type a question or choose an idea below."}</p>
                {!!chat.remaining && <div className="mx-auto mt-5 grid w-full max-w-sm gap-2">
                  {actions.map(({ label, Icon }) => (
                    <button key={label} onClick={() => send(label)}
                      className="flex min-h-14 items-center gap-3 rounded-2xl border border-transparent bg-white/85 px-3 text-left text-sm font-semibold text-slate-900 shadow-[0_3px_10px_#58349909] transition hover:border-(--bot-accent) hover:bg-white disabled:opacity-50">
                      <span className="grid size-9 place-items-center rounded-xl bg-(--bot-tint) text-(--bot-ink)"><Icon size={18} /></span>
                      {label}<ArrowUpRight size={17} className="ml-auto text-(--bot-ink)" />
                    </button>
                  ))}
                </div>}
              </section>
            )}
            {chat && <History chat={chat} />}
            {pending && <p className={styles.prompt} dir="auto">{pending}</p>}
            {busy && <Reply>{draft ? <>{lessonText(draft)}<span aria-hidden className="ml-1 inline-block h-4 w-0.5 bg-(--bot-accent) align-middle motion-safe:animate-pulse" /></>
              : <span role="status" className="text-sm text-(--bot-ink) motion-safe:animate-pulse">{pending ? "Thinking..." : study ? "Preparing your answer..." : "Opening HatBot..."}</span>}</Reply>}
            {!welcome && !disabled && <div className="flex flex-wrap gap-2">
              {suggestions.map(s => <button key={s} onClick={() => send(s)} className="min-h-11 rounded-full border border-transparent bg-white/80 px-3.5 text-xs font-semibold text-(--bot-ink) hover:bg-white">{s}</button>)}
            </div>}
          </div>
          {paused && <button onClick={() => follow(true)} className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-(--bot-accent) px-4 py-2 text-xs font-semibold text-white shadow-lg"><ArrowDown size={14} />Latest</button>}
        </div>
        <footer hidden={showHistory} className="shrink-0 bg-white/50 px-3 pb-3 pt-2 sm:px-5 sm:pb-4">
          {error && <p role="alert" className="mb-2 text-sm text-danger">{error}</p>}
          <div className="mb-2 flex items-center justify-between gap-2 px-1 text-xs text-slate-900" role="status">
            <span>{busy ? draft ? "Writing answer..." : "Connecting..." : chat ? chat.remaining + " left today" : "HatBot unavailable"}</span>
            <span>Resets at midnight PKT</span>
          </div>
          <form className="rounded-[24px] border border-transparent bg-white p-1.5 shadow-[0_6px_24px_#4e268817] focus-within:border-(--bot-accent) focus-within:ring-2 focus-within:ring-(--bot-tint)"
            onSubmit={e => { e.preventDefault(); void send(input); }}>
            <div className="flex items-end gap-1">
              <textarea aria-label="Ask HatBot" rows={1} maxLength={1200} value={input} disabled={disabled}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void send(input);
                  }
                }}
                onChange={e => setInput(e.target.value)} placeholder={admin ? "Review #123 or ask about mocks" : general ? "Ask about your exam" : "Ask a follow-up"}
                className="max-h-[18dvh] min-w-0 flex-1 resize-none bg-transparent py-2.5 pl-3 text-base leading-6 outline-none placeholder:text-slate-500 [field-sizing:content]" />
              <button aria-label="Send" disabled={disabled || !input.trim()} className="grid size-11 shrink-0 place-items-center rounded-full bg-(--bot-accent) text-white shadow-sm hover:bg-(--bot-ink) disabled:bg-slate-100 disabled:text-slate-500"><ArrowUp size={21} /></button>
            </div>
          </form>
          <p className="mt-2 px-1 text-[11px] leading-4 text-slate-900">Gemini receives your questions and relevant study data. Admins can review chats. Check answers and keep personal details private.</p>
        </footer>
      </div>
    </dialog>
  );
}
