import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, TrendingDown, TrendingUp, Zap } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Card, CardHeader, EmptyState } from "@/components/ui/card";
import { QuizBuilder } from "@/features/quizzes/quiz-builder";
import { pageApi } from "@/lib/api/server";
import { getTrack } from "@/lib/api/track";
import type { Overview } from "@/lib/api/types";
import { scoreTone } from "@/lib/palette";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Quizzes" };

export default async function QuizzesPage() {
  const [{ ov }, stats] = await Promise.all([getTrack("/quizzes"), pageApi<Overview>("/me/overview")]);
  const subjects = ov.sections.flatMap((s) => s.subjects.map((sub) => ({ id: sub.id, name: sub.name, available: sub.available })));
  const quizzes = stats.scores.recent.filter((s) => s.mode === "quiz").reverse();

  return (
    <>
      <PageHeader
        eyebrow={`${ov.exam.code} · ${ov.category.name}`}
        title="Quizzes"
        description="Short, focused quizzes with instant feedback, explanations and a score at the end."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="min-w-0 self-start overflow-hidden">
          <div className="hero-surface relative flex items-center gap-4 overflow-hidden p-5 text-white sm:p-7">
            <Zap className="absolute -right-4 -bottom-8 hidden size-44 rotate-12 text-white/10 sm:block" strokeWidth={1.5} aria-hidden />
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/30">
              <Zap className="h-6 w-6" aria-hidden />
            </span>
            <div className="relative">
              <h2 className="text-xl font-extrabold text-white">Build a quiz</h2>
              <p className="mt-1 text-sm text-blue-50">Pick a subject, length and level.</p>
            </div>
          </div>
          <div className="p-4 sm:p-6">
            <QuizBuilder category={ov.category.code} subjects={subjects} />
          </div>
        </Card>

        <div className="min-w-0 space-y-6">
          <Card className="overflow-hidden rounded-2xl">
            <CardHeader
              className="border-indigo-100 bg-indigo-50"
              title={
                <span className="flex items-center gap-2">
                  <BarChart3 className="size-9 rounded-xl bg-indigo-600 p-2 text-white" aria-hidden /> Your quiz scores
                </span>
              }
            />
            {quizzes.length === 0 ? (
              <EmptyState icon={<Zap className="h-5 w-5" />} title="No quizzes yet" description="Your scores appear here after your first quiz." />
            ) : (
              <ul className="divide-y divide-line">
                {quizzes.map((q) => {
                  const tone = scoreTone(q.percent);
                  return (
                    <li key={q.id}>
                      <Link href={`/results/${q.id}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-slate-50">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-forest-950">{q.title.replace(/^[^:]+:\s*/, "")}</p>
                          <p className="text-xs text-muted">{formatDate(q.date)}</p>
                        </div>
                        <div className="w-20">
                          <p className={cn("tabular text-right text-sm font-bold", tone.text)}>{q.percent}%</p>
                          <div className={cn("mt-1 h-1.5 overflow-hidden rounded-full", tone.soft)}>
                            <div className={cn("h-full rounded-full", tone.bar)} style={{ width: `${Math.max(4, q.percent)}%` }} />
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="overflow-hidden p-5">
            <h3 className="-mx-5 -mt-5 mb-4 flex items-center gap-2 border-b border-teal-100 bg-teal-50 px-5 py-4 text-base font-bold">
              <TrendingUp className="size-9 shrink-0 rounded-xl bg-teal-700 p-2 text-white" aria-hidden /> Performance by subject
            </h3>
            {stats.strong_subjects.length === 0 && stats.weak_subjects.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Answer at least 5 questions in a subject to see how you are doing.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {stats.strong_subjects.length > 0 && (
                  <SubjectList title="Strong" icon={<TrendingUp className="h-4 w-4 text-emerald-600" aria-hidden />} items={stats.strong_subjects} />
                )}
                {stats.weak_subjects.length > 0 && (
                  <SubjectList title="Needs work" icon={<TrendingDown className="h-4 w-4 text-rose-600" aria-hidden />} items={stats.weak_subjects} />
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

function SubjectList({ title, icon, items }: { title: string; icon: React.ReactNode; items: Overview["subjects"] }) {
  return (
    <div>
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
        {icon} {title}
      </p>
      <ul className="mt-2 space-y-2">
        {items.map((s) => {
          const tone = scoreTone(s.accuracy);
          return (
            <li key={s.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-semibold text-forest-950">{s.name}</span>
              <span className={cn("tabular rounded-full px-2 py-0.5 text-xs font-bold", tone.soft, tone.text)}>{Math.round(s.accuracy)}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
