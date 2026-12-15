import type { Metadata } from "next";
import Link from "next/link";
import { Lock, MessageCircle, MessagesSquare, Pin, Search, ShieldCheck } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Card, EmptyState } from "@/components/ui/card";
import { NewThreadForm } from "@/features/forum/forum-forms";
import { ago, initials, SECTION_DOT, SECTION_LABEL } from "@/features/forum/sections";
import { pageApi } from "@/lib/api/server";
import type { ForumList, ForumSection } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Discussion Forum" };

type SP = { section?: string; q?: string; page?: string; mine?: string };

export default async function ForumPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const qs = new URLSearchParams();
  if (sp.section) qs.set("section", sp.section);
  if (sp.q) qs.set("q", sp.q.slice(0, 80));
  if (sp.mine === "1") qs.set("mine", "true");
  if (page > 1) qs.set("page", String(page));
  const data = await pageApi<ForumList>(`/forum/threads${qs.size ? `?${qs}` : ""}`, {}, "/forum");
  const active = data.sections.includes(sp.section as ForumSection) ? (sp.section as ForumSection) : undefined;
  const mine = sp.mine === "1";

  const tab = (section?: ForumSection, my = false) => {
    const p = new URLSearchParams();
    if (section) p.set("section", section);
    if (my) p.set("mine", "1");
    return p.size ? `/forum?${p}` : "/forum";
  };

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <MessagesSquare className="h-3.5 w-3.5" aria-hidden /> Community
          </>
        }
        title="Discussion Forum"
        description="Ask what you are stuck on, help others with what you know, and read announcements from the HATroom team."
        action={!data.banned && <NewThreadForm sections={data.sections} isAdmin={data.can_moderate} defaultSection={active} />}
      />

      {data.banned && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          An admin has stopped you from posting. You can still read every discussion.
        </div>
      )}

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav className="flex flex-wrap gap-2" aria-label="Forum sections">
          {[undefined, ...data.sections].map((s) => {
            const on = !mine && active === s;
            return (
              <Link
                key={s ?? "all"}
                href={tab(s)}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors",
                  on ? "border-[#0b1a3a] bg-[#0b1a3a] text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400",
                )}
              >
                {s && <span className={cn("h-2 w-2 rounded-full", SECTION_DOT[s])} aria-hidden />}
                {s ? SECTION_LABEL[s] : "All"}
              </Link>
            );
          })}
          <Link
            href={tab(undefined, true)}
            aria-current={mine ? "page" : undefined}
            className={cn(
              "inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm font-semibold",
              mine ? "border-[#0b1a3a] bg-[#0b1a3a] text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-400",
            )}
          >
            My questions
          </Link>
        </nav>
        <form action="/forum" className="relative w-full lg:w-72" role="search">
          {active && <input type="hidden" name="section" value={active} />}
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            name="q"
            defaultValue={sp.q ?? ""}
            maxLength={80}
            placeholder="Search discussions"
            aria-label="Search discussions"
            className="h-10 w-full rounded-full border border-slate-200 bg-white pl-9 pr-4 text-sm focus:border-forest-700 focus:outline-none focus:ring-2 focus:ring-forest-100"
          />
        </form>
      </div>

      <Card className="overflow-hidden">
        {data.threads.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="h-6 w-6" aria-hidden />}
            title={sp.q ? "No discussions match your search" : mine ? "You have not asked anything yet" : "No discussions here yet"}
            description={sp.q ? "Try other words, or ask it yourself." : "Be the first: ask a question and other students can help."}
          />
        ) : (
          <ul className="divide-y divide-line">
            {data.threads.map((t) => (
              <li key={t.id}>
                <Link href={`/forum/${t.id}`} className={cn("flex gap-4 px-5 py-4 transition-colors hover:bg-slate-50", t.pinned && "bg-amber-50/50")}>
                  <span
                    className={cn(
                      "grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-extrabold",
                      t.author.team ? "bg-[#0b1a3a] text-amber-300" : "bg-slate-100 text-slate-600",
                    )}
                    aria-hidden
                  >
                    {initials(t.author.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start gap-2">
                      {t.pinned && <Pin className="mt-1 h-3.5 w-3.5 shrink-0 text-amber-600" aria-label="Pinned" />}
                      {t.locked && <Lock className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-500" aria-label="Locked" />}
                      <span className="font-bold leading-snug text-[#0b1a3a] [overflow-wrap:anywhere]">{t.title}</span>
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={cn("h-2 w-2 rounded-full", SECTION_DOT[t.section])} aria-hidden />
                        {SECTION_LABEL[t.section]}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {t.author.team && <ShieldCheck className="h-3.5 w-3.5 text-[#1e5fd6]" aria-hidden />}
                        {t.author.team ? "HATroom team" : t.author.name}
                      </span>
                      <span>active {ago(t.last_activity_at)}</span>
                      {data.can_moderate && t.exam && <span>{t.exam}</span>}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-center justify-center rounded-xl bg-slate-50 px-3 text-center">
                    <span className="text-base font-extrabold text-[#0b1a3a]">{t.reply_count}</span>
                    <span className="text-[11px] text-muted">{t.reply_count === 1 ? "reply" : "replies"}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Pagination
        page={page}
        pageSize={data.page_size}
        total={data.total}
        basePath="/forum"
        params={{ section: active, q: sp.q, mine: mine ? "1" : undefined }}
      />
    </>
  );
}
