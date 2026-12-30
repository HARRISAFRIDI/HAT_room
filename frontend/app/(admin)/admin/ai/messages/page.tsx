import Link from "next/link";
import { Breadcrumbs, PageHeader } from "@/components/shared/page-header";
import { Button, LinkButton } from "@/components/ui/button";
import { pageApi, requireAdmin } from "@/lib/api/server";

type Student = { full_name: string; email: string };
type Thread = Student & { id: number; general: boolean; preview: string; turns: number };
type Turn = { id: number; message: string; answer: string };
type Results<T> = { items: T[]; more: boolean };
type Conversation = Student & Results<Turn> & { explanation: string | null };
type Params = { q?: string; page?: string; thread?: string; before?: string };

const path = "/admin/ai/messages";

export default async function Messages({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = String(params.q ?? "").trim().slice(0, 120);
  const page = Math.max(1, Math.min(1000000, Math.floor(Number(params.page)) || 1));
  const list = (n: number) => `${path}?q=${encodeURIComponent(q)}&page=${n}`;
  const back = list(page);
  const crumbs = [{ href: "/admin/ai", label: "AI settings" }];

  if (params.thread && /^\d+$/.test(params.thread)) {
    const url = `${back}&thread=${params.thread}`;
    const before = params.before ? `?before=${encodeURIComponent(params.before)}` : "";
    const chat = await pageApi<Conversation>(`${path}/${params.thread}${before}`);
    return (
      <div className="max-w-3xl [overflow-wrap:anywhere]">
        <Breadcrumbs items={[...crumbs, { href: back, label: "User AI messages" }, { label: chat.full_name }]} />
        <PageHeader title={chat.full_name} description={chat.email}
          action={<LinkButton variant="secondary" href={back}>All conversations</LinkButton>} />
        {chat.explanation && (
          <details className="mb-5 rounded-xl border border-line bg-surface p-4">
            <summary className="cursor-pointer font-semibold">Original MCQ explanation</summary>
            <p className="mt-3 whitespace-pre-wrap">{chat.explanation}</p>
          </details>
        )}
        <nav className="mb-4 flex gap-4 text-sm font-semibold text-forest-900">
          {chat.more && <Link href={`${url}&before=${chat.items[0].id}`}>Older messages</Link>}
          {before && <Link href={url}>Latest messages</Link>}
        </nav>
        <ol className="space-y-6">
          {chat.items.map(turn => (
            <li key={turn.id} className="space-y-3">
              <div className="ml-auto w-fit max-w-[90%] rounded-xl bg-forest-900 px-4 py-3 text-white">
                <p className="mb-1 text-xs font-bold">{chat.full_name}</p>
                <p className="whitespace-pre-wrap">{turn.message}</p>
              </div>
              <div className="w-fit max-w-[95%] rounded-xl border border-line bg-surface px-4 py-3">
                <p className="mb-1 text-xs font-bold text-forest-800">HatBot Assistant</p>
                <p className="whitespace-pre-wrap">{turn.answer}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const result = await pageApi<Results<Thread>>(back);
  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[...crumbs, { label: "User AI messages" }]} />
      <PageHeader title="User AI messages" description="General chats and MCQ follow-ups, most recent first." />
      <form action={path} className="mb-5 flex flex-wrap items-center gap-2">
        <input name="q" defaultValue={q} maxLength={120} type="search" aria-label="Student name or email"
          placeholder="Student name or email" className="min-w-0 flex-1 basis-52 rounded-lg border border-line px-3 py-2" />
        <Button type="submit">Search</Button>
        {q && <LinkButton href={path} variant="ghost">Clear</LinkButton>}
      </form>
      <div className="divide-y divide-line rounded-xl border border-line bg-surface">
        {!result.items.length && <p className="p-5 text-muted">No conversations found.</p>}
        {result.items.map(item => (
          <Link key={item.id} href={`${back}&thread=${item.id}`} prefetch={false}
            className="block p-4 hover:bg-forest-50 [overflow-wrap:anywhere]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong>{item.full_name}</strong>
              <span className="text-xs font-semibold text-forest-800">
                {item.general ? "General" : "MCQ"} &middot; {item.turns} {item.turns === 1 ? "reply" : "replies"}
              </span>
            </div>
            <p className="text-sm text-muted">{item.email}</p>
            <p className="mt-2 truncate">{item.preview}</p>
          </Link>
        ))}
      </div>
      <nav className="mt-4 flex gap-3">
        {page > 1 && <LinkButton variant="secondary" href={list(page - 1)}>Previous</LinkButton>}
        {result.more && <LinkButton variant="secondary" href={list(page + 1)}>Next</LinkButton>}
      </nav>
    </div>
  );
}
