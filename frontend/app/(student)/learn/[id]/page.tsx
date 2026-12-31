import { StudyAI } from "@/features/ai/tutor";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock3, Crown, ListChecks, Lock, Target } from "lucide-react";

import { Breadcrumbs } from "@/components/shared/page-header";
import { DoneButton } from "@/features/learn/done-button";
import { CALLOUT, LEARNING_PATH, LessonBody, lessonTopics } from "@/features/learn/lesson-body";
import { StartButton } from "@/features/prepare/start-button";
import { pageApi, requireUser } from "@/lib/api/server";
import type { LessonDetail } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [l, me] = await Promise.all([
    pageApi<LessonDetail>(`/learn/lessons/${encodeURIComponent(id)}`, {}, `/learn/${id}`),
    requireUser(`/learn/${id}`),
  ]);
  const topics = lessonTopics(l.body);
  const nextHref = l.next ? `/learn/${l.next.id}` : undefined;
  const present = new Set(l.body.flatMap((b) => (b.t === "callout" ? [b.kind] : [])));
  const path = LEARNING_PATH.filter((k) => present.has(k));

  return (
    <div className="mx-auto max-w-6xl">
      <Breadcrumbs items={[{ href: "/learn", label: "Learn" }, { label: l.subject.name }]} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <article className="min-w-0">
          <header className="mb-8">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
              <span className="rounded-full bg-forest-50 px-2.5 py-0.5 font-semibold text-forest-700">{l.subject.name}</span>
              <span>
                Lesson {l.position} of {l.count}
              </span>
              <span className="flex items-center gap-1">
                <Clock3 className="h-3.5 w-3.5" aria-hidden /> {l.minutes} min read
              </span>
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-forest-950 sm:text-[2.5rem]">{l.title}</h1>
            {l.summary && <p className="mt-3 max-w-2xl text-lg text-slate-600">{l.summary}</p>}
            {!l.locked && <div className="mt-4"><StudyAI action="lesson" lesson_id={l.id} /></div>}
          </header>

          {l.locked && (
            <section aria-labelledby="locked" className="mb-10 max-w-[44rem] overflow-hidden rounded-2xl border border-amber-200 bg-white">
              <div className="bg-gradient-to-br from-amber-100 via-amber-50 to-white px-5 py-6 sm:px-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-400 text-forest-950">
                  <Lock className="h-5 w-5" aria-hidden />
                </span>
                <h2 id="locked" className="mt-3 text-xl font-extrabold text-forest-950">This lesson is part of Premium</h2>
                <p className="mt-1 text-sm text-slate-700">
                  The first lessons of every subject are free. Premium opens every lesson, every past paper and all section-wise practice.
                </p>
                <Link
                  href="/premium"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-forest-950 hover:bg-amber-500"
                >
                  <Crown className="h-4 w-4" aria-hidden /> Get Premium
                </Link>
              </div>
              {topics.length > 0 && (
                <div className="border-t border-amber-100 px-5 py-4 sm:px-6">
                  <p className="text-sm font-semibold text-slate-700">What you will learn</p>
                  <ol className="mt-2 space-y-2 text-sm text-slate-700">
                    {topics.map((t, i) => (
                      <li key={t.id} className="flex items-center gap-3">
                        <span className="tabular grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">{i + 1}</span>
                        {t.text}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </section>
          )}

          {/* Contents first: what this lesson covers, and how each topic is laid out. */}
          {!l.locked && topics.length > 0 && (
            <section aria-labelledby="contents" className="mb-10 max-w-[44rem] overflow-hidden rounded-2xl border border-forest-100 bg-white">
              <div className="bg-forest-50 px-5 py-4">
                <h2 id="contents" className="flex items-center gap-2 text-base font-bold text-forest-950">
                  <ListChecks className="h-5 w-5 text-forest-700" aria-hidden /> In this lesson
                </h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  {topics.length === 1 ? "One topic" : `${topics.length} topics`}, about {l.minutes} minutes. Read them in order.
                </p>
              </div>
              <ol className="divide-y divide-slate-100">
                {topics.map((t, i) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="group flex items-center gap-4 px-5 py-3 hover:bg-slate-50">
                      <span className="tabular grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-900 text-sm font-bold text-white">{i + 1}</span>
                      <span className="flex-1 font-semibold text-slate-900 group-hover:text-forest-700">{t.text}</span>
                      <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-forest-700" aria-hidden />
                    </a>
                  </li>
                ))}
              </ol>
              {path.length > 2 && (
                <div className="border-t border-slate-100 px-5 py-4">
                  <p className="text-sm font-semibold text-slate-700">Each topic walks you through</p>
                  <ul className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                    {path.map((k, i) => {
                      const c = CALLOUT[k];
                      const Icon = c.icon;
                      return (
                        <li key={k} className="flex items-center gap-1.5">
                          {i > 0 && <span className="text-slate-300" aria-hidden>›</span>}
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 text-slate-700">
                            <span className={cn("grid h-5 w-5 place-items-center rounded-full text-white", c.chip)}>
                              <Icon className="h-3 w-3" aria-hidden />
                            </span>
                            {k === "analogy" ? "Analogy" : k === "example" ? "Example" : c.label}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </section>
          )}

          {!l.locked && (
            <div className="max-w-[44rem]">
              <LessonBody blocks={l.body} />
            </div>
          )}

          {/* Finish */}
          {!l.locked && (
            <div className="mt-12 max-w-[44rem] rounded-2xl hero-surface p-5 text-white sm:p-6">
              <p className="text-lg font-bold">{l.done ? "You have learned this lesson." : "Finished reading?"}</p>
              <p className="mt-0.5 text-sm text-blue-50">Lock it in with 10 quick MCQs on {l.subject.name}.</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <DoneButton lessonId={l.id} done={l.done} nextHref={nextHref} className="sm:w-64" />
                {l.subject.id !== null && me.preferred_category && (
                  <StartButton
                    endpoint="/practice"
                    body={{ category: me.preferred_category, mode: "subject", ref_id: l.subject.id, count: 10 }}
                    variant="secondary"
                    size="lg"
                    warning={
                      (l.subject_done ?? 0) < l.count ? (
                        <PractiseEarlyNote done={l.subject_done ?? 0} count={l.count} subject={l.subject.name} />
                      ) : undefined
                    }
                  >
                    <Target className="h-4 w-4" aria-hidden /> Practise 10 MCQs
                  </StartButton>
                )}
              </div>
            </div>
          )}

          <nav className="mt-6 grid max-w-[44rem] gap-3 sm:grid-cols-2" aria-label="Lessons">
            {l.prev ? (
              <Link href={`/learn/${l.prev.id}`} className="group rounded-2xl border border-slate-200 bg-white p-4 hover:border-forest-100 hover:bg-forest-50/40">
                <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Previous lesson
                </span>
                <span className="mt-1 block font-semibold text-slate-900 group-hover:text-forest-700">{l.prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {l.next && (
              <Link href={`/learn/${l.next.id}`} className="group rounded-2xl border border-slate-200 bg-white p-4 text-right hover:border-forest-100 hover:bg-forest-50/40">
                <span className="flex items-center justify-end gap-1 text-xs font-semibold text-slate-500">
                  Next lesson <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </span>
                <span className="mt-1 block font-semibold text-slate-900 group-hover:text-forest-700">{l.next.title}</span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-6 space-y-4">
            {!l.locked && topics.length > 1 && (
              <nav aria-label="Topics" className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-sm font-bold text-forest-950">Topics</p>
                <ol className="mt-3 space-y-2.5 text-sm">
                  {topics.map((t, i) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className="flex gap-2.5 text-slate-600 hover:text-forest-700">
                        <span className="tabular grid h-5 w-5 shrink-0 place-items-center rounded-full bg-forest-50 text-[11px] font-bold text-forest-700">{i + 1}</span>
                        <span>{t.text}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            {!l.locked && <DoneButton lessonId={l.id} done={l.done} nextHref={nextHref} />}
            <Link href="/learn" className="block text-center text-sm font-semibold text-forest-700 hover:underline">
              All lessons
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

/** Practice draws from the whole subject, so warn before it covers lessons not read yet. */
function PractiseEarlyNote({ done, count, subject }: { done: number; count: number; subject: string }) {
  return (
    <div lang="ur" dir="rtl" className="text-right">
      <p className="urdu text-[17px] font-semibold text-amber-900">براہِ کرم پہلے تمام اسباق مکمل کریں، پھر پریکٹس شروع کریں۔</p>
      <p className="urdu mt-1 text-[15px] text-slate-700">
        اس پریکٹس میں {subject} کے تمام اسباق سے سوالات (MCQs) آئیں گے، ان میں وہ سوالات بھی ہوں گے جو آپ نے ابھی نہیں پڑھے۔ آپ
        نے {count} میں سے {done} سبق مکمل کیے ہیں۔
      </p>
    </div>
  );
}
