import type { Metadata } from "next";
import { Lock, Pin, ShieldCheck, Trash2 } from "lucide-react";

import { Breadcrumbs } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { ActionButton } from "@/features/admin/action-button";
import { BlockUser, ReplyForm } from "@/features/forum/forum-forms";
import { ago, initials, SECTION_DOT, SECTION_LABEL } from "@/features/forum/sections";
import { pageApi } from "@/lib/api/server";
import type { ForumAuthor, ForumThreadPage } from "@/lib/api/types";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Discussion" };

function Avatar({ author }: { author: ForumAuthor }) {
  return (
    <span
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-extrabold",
        author.team ? "bg-[#0b1a3a] text-amber-300" : "bg-slate-100 text-slate-600",
      )}
      aria-hidden
    >
      {initials(author.name)}
    </span>
  );
}

function Byline({ author, at }: { author: ForumAuthor; at: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-sm">
      <span className="font-bold text-[#0b1a3a]">{author.name}</span>
      {author.team && (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#1e5fd6] ring-1 ring-inset ring-blue-100">
          <ShieldCheck className="h-3 w-3" aria-hidden /> HATroom team
        </span>
      )}
      <time dateTime={at} title={formatDate(at)} className="text-xs text-muted">
        {ago(at)}
      </time>
    </p>
  );
}

export default async function ThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await pageApi<ForumThreadPage>(`/forum/threads/${Number(id) || 0}`, {}, `/forum/${id}`);
  const t = data.thread;
  const mod = data.can_moderate;
  const canReply = !data.banned && (!t.locked || mod);

  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ href: "/forum", label: "Discussion Forum" }, { label: SECTION_LABEL[t.section] }]} />

      <Card className="mt-4 p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full", SECTION_DOT[t.section])} aria-hidden />
            {SECTION_LABEL[t.section]}
          </span>
          {t.pinned && (
            <span className="inline-flex items-center gap-1 text-amber-700">
              <Pin className="h-3.5 w-3.5" aria-hidden /> Pinned
            </span>
          )}
          {t.locked && (
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3.5 w-3.5" aria-hidden /> Locked
            </span>
          )}
          {mod && <span>{t.exam ?? "HAT and USAT"}</span>}
        </div>
        <h1 className="text-xl font-extrabold leading-snug text-[#0b1a3a] [overflow-wrap:anywhere] sm:text-2xl">{t.title}</h1>
        <div className="mt-4 flex gap-3">
          <Avatar author={t.author} />
          <div className="min-w-0 flex-1">
            <Byline author={t.author} at={t.created_at} />
            <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink [overflow-wrap:anywhere]">{t.body}</p>
          </div>
        </div>

        {(t.mine || mod) && (
          <div className="mt-5 flex flex-wrap items-start gap-2 border-t border-line pt-4">
            {mod && (
              <>
                <ActionButton path={`/admin/forum/threads/${t.id}`} method="PATCH" body={{ pinned: !t.pinned }}>
                  <Pin className="h-3.5 w-3.5" aria-hidden /> {t.pinned ? "Unpin" : "Pin to top"}
                </ActionButton>
                <ActionButton path={`/admin/forum/threads/${t.id}`} method="PATCH" body={{ locked: !t.locked }}>
                  <Lock className="h-3.5 w-3.5" aria-hidden /> {t.locked ? "Unlock" : "Lock replies"}
                </ActionButton>
              </>
            )}
            <ActionButton
              path={`/forum/threads/${t.id}`}
              method="DELETE"
              variant="danger"
              confirmText="Delete this thread and all its replies?"
              redirectTo="/forum"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete thread
            </ActionButton>
            {mod && !t.mine && !t.author.team && t.author.id && <BlockUser userId={t.author.id} name={t.author.name} />}
          </div>
        )}
      </Card>

      <h2 className="mb-3 mt-8 text-sm font-bold text-ink-soft">
        {t.reply_count} {t.reply_count === 1 ? "reply" : "replies"}
      </h2>

      {data.posts.length > 0 && (
        <ol className="space-y-3">
          {data.posts.map((p) => (
            <li key={p.id}>
              <Card className={cn("p-4 sm:p-5", p.author.team && "border-blue-100 bg-blue-50/30")}>
                <div className="flex gap-3">
                  <Avatar author={p.author} />
                  <div className="min-w-0 flex-1">
                    <Byline author={p.author} at={p.created_at} />
                    <p className="mt-1.5 whitespace-pre-wrap leading-relaxed text-ink [overflow-wrap:anywhere]">{p.body}</p>
                    {(p.mine || mod) && (
                      <div className="mt-3 flex flex-wrap items-start gap-2">
                        <ActionButton
                          path={`/forum/posts/${p.id}`}
                          method="DELETE"
                          variant="ghost"
                          confirmText="Delete this reply?"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                        </ActionButton>
                        {mod && !p.mine && !p.author.team && p.author.id && <BlockUser userId={p.author.id} name={p.author.name} />}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-6">
        {canReply ? (
          <ReplyForm threadId={t.id} />
        ) : (
          <p className="rounded-xl border border-line bg-slate-50 px-4 py-3 text-sm text-muted">
            {data.banned ? "An admin has stopped you from posting. You can still read." : "This thread is locked, so no new replies can be added."}
          </p>
        )}
      </div>
    </div>
  );
}
