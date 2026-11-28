import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock3, Target } from "lucide-react";

import { Breadcrumbs } from "@/components/shared/page-header";
import { DoneButton } from "@/features/learn/done-button";
import { LessonBody, headingId } from "@/features/learn/lesson-body";
import { StartButton } from "@/features/prepare/start-button";
import { pageApi } from "@/lib/api/server";
import type { LessonDetail } from "@/lib/api/types";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = await pageApi<LessonDetail>(`/learn/lessons/${encodeURIComponent(id)}`, {}, `/learn/${id}`);
  const toc = l.body.map((b, i) => (b.t === "h" ? { id: headingId(i), text: b.text } : null)).filter(Boolean) as { id: string; text: string }[];
  const nextHref = l.next ? `/learn/${l.next.id}` : undefined;

  return (
    <div className="mx-auto max-w-6xl">
      <Breadcrumbs items={[{ href: "/learn", label: "Learn" }, { label: l.subject.name }]} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <article className="min-w-0">
          <header className="mb-8 border-b border-slate-200 pb-6">
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">{l.subject.name}</span>
              <span className="text-slate-500">
                Lesson {l.position} of {l.count}
              </span>
              <span className="flex items-center gap-1 text-slate-500">
                <Clock3 className="h-3.5 w-3.5" aria-hidden /> {l.minutes} min read
              </span>
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-[2.5rem]">{l.title}</h1>
            {l.summary && <p className="mt-3 max-w-2xl text-lg text-slate-600">{l.summary}</p>}
          </header>

          <div className="max-w-[44rem]">
            <LessonBody blocks={l.body} />
          </div>

          {/* Finish */}
          <div className="mt-10 max-w-[44rem] rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="font-semibold text-slate-900">{l.done ? "You have learned this lesson." : "Finished reading?"}</p>
            <p className="mt-0.5 text-sm text-slate-500">Lock it in with a few questions on {l.subject.name}.</p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <DoneButton lessonId={l.id} done={l.done} nextHref={nextHref} className="sm:w-64" />
              {l.subject.id !== null && (
                <StartButton endpoint="/practice" body={{ mode: "subject", ref_id: l.subject.id, count: 10 }} variant="secondary" size="lg">
                  <Target className="h-4 w-4" aria-hidden /> Practise 10 MCQs
                </StartButton>
              )}
            </div>
          </div>

          <nav className="mt-6 grid max-w-[44rem] gap-3 sm:grid-cols-2" aria-label="Lessons">
            {l.prev ? (
              <Link href={`/learn/${l.prev.id}`} className="group rounded-2xl border border-slate-200 bg-white p-4 hover:border-slate-300">
                <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Previous
                </span>
                <span className="mt-1 block font-semibold text-slate-900 group-hover:text-blue-700">{l.prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {l.next && (
              <Link href={`/learn/${l.next.id}`} className="group rounded-2xl border border-slate-200 bg-white p-4 text-right hover:border-slate-300">
                <span className="flex items-center justify-end gap-1 text-xs font-semibold text-slate-500">
                  Next <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </span>
                <span className="mt-1 block font-semibold text-slate-900 group-hover:text-blue-700">{l.next.title}</span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-4">
            {toc.length > 1 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">On this page</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className="block text-slate-600 hover:text-blue-700">
                        {t.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <DoneButton lessonId={l.id} done={l.done} nextHref={nextHref} />
            <Link href="/learn" className="block text-center text-sm font-semibold text-blue-700 hover:underline">
              All lessons
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
