import { CalendarCheck, Clock, Mail, MapPin, Phone, UserRound } from "lucide-react";

import { Breadcrumbs } from "@/components/shared/page-header";
import { Badge, Card, CardHeader, ProgressBar, StatTile } from "@/components/ui/card";
import { ActionButton } from "@/features/admin/action-button";
import { Columns, Donut, HBars, ScoreLine } from "@/features/admin/charts";
import { AREA_LABEL, examColor, FEATURE, OTHER, foldSlices, shortDay, timeAgo, type FeatureKey } from "@/features/admin/student-meta";
import { getMe, pageApi } from "@/lib/api/server";
import { cn, formatDate, formatDay } from "@/lib/utils";

interface Detail {
  student: {
    id: string;
    full_name: string;
    email: string;
    phone: string | null;
    city: string | null;
    role: string;
    is_active: boolean;
    is_super_admin: boolean;
    daily_goal: number;
    created_at: string;
    last_login_at: string | null;
    last_active_at: string | null;
    google_linked: boolean;
    exam: string | null;
    exam_name: string | null;
    category: string | null;
    category_name: string | null;
  };
  totals: {
    attempts: number;
    submitted: number;
    answered: number;
    correct: number;
    accuracy: number;
    avg_score: number | null;
    time_min: number;
    lessons: number;
    cards: number;
    card_reps: number;
    bookmarks: number;
  };
  features: { key: FeatureKey; label: string; count: number; visits: number; first_at: string | null; last_at: string | null }[];
  journey: { key: FeatureKey; label: string; at: string }[];
  visits_tracked: boolean;
  pages: { area: string; first_at: string; last_at: string; visits: number }[];
  categories: { code: string; name: string; exam: string; attempts: number }[];
  subjects: { subject: string; answered: number; correct: number; accuracy: number }[];
  topics: { topic: string; subject: string; answered: number; correct: number; accuracy: number }[];
  scores: { id: string; title: string; feature: FeatureKey; at: string; accuracy: number; score: number; total_marks: number }[];
  activity: { day: string; answered: number; sessions: number }[];
  recent: {
    id: string;
    title: string;
    feature: FeatureKey;
    status: string;
    started_at: string;
    submitted_at: string | null;
    question_count: number;
    accuracy: number | null;
    score: number | null;
    total_marks: number | null;
  }[];
  plan: { kind: string; days: number; start_date: string; exam_date: string | null; daily_minutes: number; status: string; tasks: number; done: number } | null;
}

const fmt = (n: number) => n.toLocaleString("en-US");
const tone = (v: number) => (v >= 70 ? "text-success" : v >= 40 ? "text-gold-700" : "text-danger");

function hours(min: number) {
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`;
}

export default async function StudentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [d, me] = await Promise.all([pageApi<Detail>(`/admin/students/${id}`, {}, `/admin/students/${id}`), getMe()]);
  const st = d.student;
  const t = d.totals;

  const effort = foldSlices(
    d.features.map((f) => ({ label: FEATURE[f.key].label, value: f.count, color: FEATURE[f.key].color })),
  );
  const activity = d.activity.map((a) => ({ key: a.day, label: shortDay(a.day), value: a.answered }));
  const activeDays = d.activity.filter((a) => a.answered > 0 || a.sessions > 0).length;
  const used = d.features.filter((f) => f.count > 0 || f.visits > 0);
  const initials = st.full_name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ href: "/admin/students", label: "Students" }, { label: st.full_name }]} />

      {/* Profile banner */}
      <section className="viz-rise relative overflow-hidden rounded-2xl hero-surface px-6 py-6 text-white sm:px-8">
        <span className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" aria-hidden />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/15 text-xl font-bold ring-1 ring-white/30">{initials || <UserRound />}</div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">{st.full_name}</h1>
                {!st.is_active && <span className="rounded-full bg-rose-500/90 px-2 py-0.5 text-xs font-semibold">Disabled</span>}
                {st.role === "admin" && <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold">admin</span>}
                {st.google_linked && <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold">Google</span>}
              </div>
              <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85">
                <li className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" aria-hidden />{st.email}</li>
                {st.phone && <li className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" aria-hidden />{st.phone}</li>}
                {st.city && <li className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" aria-hidden />{st.city}</li>}
                <li className="flex items-center gap-1.5"><CalendarCheck className="h-3.5 w-3.5" aria-hidden />Joined {formatDate(st.created_at)} PKT</li>
                <li className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  {st.last_active_at ? (
                    <time dateTime={st.last_active_at}>Last active {timeAgo(st.last_active_at, { relativeOnly: true })} · {formatDate(st.last_active_at)} PKT</time>
                  ) : "No activity yet"}
                </li>
              </ul>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-white/12 px-4 py-2.5 ring-1 ring-white/25">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">Test</p>
              <p className="text-lg font-bold">{st.exam ?? "Not chosen"}</p>
            </div>
            <div className="max-w-[280px] rounded-xl bg-white/12 px-4 py-2.5 ring-1 ring-white/25">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">Category</p>
              <p className="truncate text-lg font-bold" title={st.category_name ?? undefined}>{st.category_name ?? "Not chosen"}</p>
            </div>
          </div>
        </div>
        {me?.id !== st.id && !st.is_super_admin && (
          <div className="relative mt-4 flex flex-wrap gap-2">
            <ActionButton
              path={`/admin/students/${st.id}`}
              method="PATCH"
              body={{ is_active: !st.is_active }}
              variant="secondary"
              confirmText={st.is_active ? `Disable ${st.full_name}'s account?` : undefined}
            >
              {st.is_active ? "Disable account" : "Enable account"}
            </ActionButton>
          </div>
        )}
      </section>

      {/* Totals */}
      <section className="viz-rise grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatTile label="Tests taken" value={fmt(t.attempts)} sub={`${fmt(t.submitted)} submitted`} />
        <StatTile label="Questions answered" value={fmt(t.answered)} sub={`${fmt(t.correct)} correct`} />
        <StatTile label="Accuracy" value={t.answered ? `${Math.round(t.accuracy)}%` : "-"} sub={t.avg_score !== null ? `avg test score ${Math.round(t.avg_score)}%` : "no scored tests"} tone={t.answered ? (t.accuracy >= 70 ? "success" : t.accuracy >= 40 ? "gold" : "danger") : "neutral"} />
        <StatTile label="Time in tests" value={hours(t.time_min)} sub={`${activeDays} active day${activeDays === 1 ? "" : "s"} in 30`} />
        <StatTile label="Lessons finished" value={fmt(t.lessons)} sub="in Learn" />
        <StatTile label="Flashcards" value={fmt(t.cards)} sub={`${fmt(t.card_reps)} reviews`} />
      </section>

      {/* Journey + effort */}
      <section className="stagger grid gap-4 lg:grid-cols-5">
        <Card className="viz-rise min-w-0 lg:col-span-3">
          <CardHeader
            title="Journey"
            description={
              d.visits_tracked
                ? "The order in which this student first opened or used each feature"
                : "The order in which this student first used each feature (page visits are recorded from 10 Dec 2026)"
            }
          />
          <div className="p-5">
            {d.journey.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">This student has only signed up so far.</p>
            ) : (
              <ol className="relative space-y-0">
                <li className="viz-rise relative flex gap-3 pb-4">
                  <span className="absolute left-[15px] top-8 h-[calc(100%-24px)] w-px bg-line" aria-hidden />
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-ink-soft ring-1 ring-line"><UserRound className="h-4 w-4" aria-hidden /></span>
                  <div className="pt-1">
                    <p className="text-sm font-semibold text-ink">Signed up</p>
                    <p className="text-xs text-muted">{formatDate(st.created_at)}</p>
                  </div>
                </li>
                {d.journey.map((j, i) => {
                  const f = FEATURE[j.key];
                  const Icon = f.icon;
                  const row = d.features.find((x) => x.key === j.key)!;
                  return (
                    <li key={j.key} className="viz-rise relative flex gap-3 pb-4 last:pb-0" style={{ animationDelay: `${(i + 1) * 70}ms` }}>
                      {i < d.journey.length - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-24px)] w-px bg-line" aria-hidden />}
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white shadow-sm" style={{ background: f.color }}>
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 pt-1">
                        <p className="text-sm font-semibold text-ink">
                          {i === 0 && <span className="mr-1.5 rounded-full bg-forest-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-forest-800">First</span>}
                          {f.label}
                        </p>
                        <p className="text-xs text-muted">
                          {formatDate(j.at)}
                          {row.count > 0 && ` · ${fmt(row.count)} ${row.count === 1 ? f.unit[0] : f.unit[1]}`}
                          {row.visits > 0 && ` · opened ${row.visits}×`}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </Card>
        <Card className="viz-rise min-w-0 lg:col-span-2" style={{ animationDelay: "80ms" }}>
          <CardHeader title="Where effort goes" description="Tests, lessons, cards and plans per feature" />
          <div className="p-5">
            {effort.length ? <Donut data={effort} centerLabel="activities" /> : <p className="py-10 text-center text-sm text-muted">No activity yet</p>}
          </div>
        </Card>
      </section>

      {/* Scores + activity */}
      <section className="stagger grid gap-4 lg:grid-cols-2">
        <Card className="viz-rise min-w-0">
          <CardHeader title="Score trend" description={`Accuracy in the last ${d.scores.length} submitted test${d.scores.length === 1 ? "" : "s"}, dots coloured by feature`} />
          <div className="p-5">
            <ScoreLine
              data={d.scores.map((s) => ({
                key: s.id,
                value: s.accuracy,
                label: s.title,
                sub: `${FEATURE[s.feature].label} · ${formatDate(s.at)}`,
                color: FEATURE[s.feature].color,
              }))}
            />
          </div>
        </Card>
        <Card className="viz-rise min-w-0" style={{ animationDelay: "80ms" }}>
          <CardHeader title="Daily activity" description="Questions answered per day, last 30 days" />
          <div className="p-5">
            <Columns data={activity} unit={["question", "questions"]} />
          </div>
        </Card>
      </section>

      {/* Subjects + topics */}
      <section className="stagger grid gap-4 lg:grid-cols-2">
        <Card className="viz-rise min-w-0">
          <CardHeader title="Accuracy by subject" description="Submitted tests only" />
          <div className="p-5">
            <HBars
              max={100}
              empty="No submitted questions yet"
              data={d.subjects.map((s) => ({
                label: s.subject,
                value: s.accuracy,
                sub: `${fmt(s.answered)} answered`,
                display: <span className={tone(s.accuracy)}>{Math.round(s.accuracy)}%</span>,
              }))}
            />
          </div>
        </Card>
        <Card className="viz-rise min-w-0" style={{ animationDelay: "80ms" }}>
          <CardHeader title="Most practised topics" description="Questions answered per topic" />
          <div className="p-5">
            <HBars
              empty="No topic-tagged questions answered yet"
              data={d.topics.map((tp) => ({
                label: tp.topic,
                value: tp.answered,
                sub: tp.subject,
                display: (
                  <>
                    {fmt(tp.answered)} <span className={cn("ml-1 text-xs", tone(tp.accuracy))}>{Math.round(tp.accuracy)}%</span>
                  </>
                ),
              }))}
            />
          </div>
        </Card>
      </section>

      {/* Feature table + plan */}
      <section className="stagger grid gap-4 lg:grid-cols-3">
        <Card className="viz-rise min-w-0 lg:col-span-2">
          <CardHeader title="Feature by feature" description="What was done in each part of the app" />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-b border-line bg-paper text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Feature</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Done</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Opened</th>
                  <th className="px-4 py-2.5 font-semibold">First</th>
                  <th className="px-4 py-2.5 font-semibold">Last</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {d.features.map((f) => {
                  const m = FEATURE[f.key];
                  const idle = f.count === 0 && f.visits === 0;
                  return (
                    <tr key={f.key} className={cn(idle && "text-muted")}>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-2 font-semibold">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: idle ? OTHER : m.color }} aria-hidden />
                          {m.label}
                        </span>
                      </td>
                      <td className="tabular px-4 py-2.5 text-right">{f.count ? `${fmt(f.count)} ${f.count === 1 ? m.unit[0] : m.unit[1]}` : "-"}</td>
                      <td className="tabular px-4 py-2.5 text-right">{f.visits ? `${f.visits}×` : "-"}</td>
                      <td className="px-4 py-2.5 text-xs">{f.first_at ? formatDate(f.first_at) : "never"}</td>
                      <td className="px-4 py-2.5 text-xs">{f.last_at ? timeAgo(f.last_at) : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {d.pages.some((p) => !(p.area in FEATURE)) && (
            <p className="border-t border-line px-4 py-2.5 text-xs text-muted">
              Also opened:{" "}
              {d.pages
                .filter((p) => !(p.area in FEATURE))
                .map((p) => `${AREA_LABEL[p.area]?.label ?? p.area} (${p.visits}×)`)
                .join(", ")}
            </p>
          )}
          <p className="border-t border-line px-4 py-2.5 text-xs text-muted">
            {used.length} of {d.features.length} features used. &ldquo;Opened&rdquo; counts browser sessions and is recorded from 10 Dec 2026.
          </p>
        </Card>

        <div className="space-y-4">
          <Card className="viz-rise min-w-0">
            <CardHeader title="Study plan" />
            <div className="p-5 text-sm">
              {d.plan ? (
                <>
                  <p className="font-semibold text-ink">
                    {d.plan.kind === "custom" ? `${d.plan.days}-day custom plan` : `${d.plan.kind}-day plan`}{" "}
                    <Badge tone={d.plan.status === "active" ? "success" : "neutral"}>{d.plan.status}</Badge>
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Started {formatDay(d.plan.start_date)} · {d.plan.daily_minutes} min a day
                    {d.plan.exam_date && ` · test on ${formatDay(d.plan.exam_date)}`}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-muted">Tasks done</span>
                    <span className="tabular font-semibold">
                      {d.plan.done} / {d.plan.tasks}
                    </span>
                  </div>
                  <ProgressBar value={d.plan.tasks ? (d.plan.done / d.plan.tasks) * 100 : 0} className="mt-1.5" />
                </>
              ) : (
                <p className="text-muted">No study plan made.</p>
              )}
            </div>
          </Card>
          <Card className="viz-rise min-w-0">
            <CardHeader title="Categories practised" description={`Daily goal: ${st.daily_goal} questions`} />
            <div className="p-5">
              <HBars
                empty="No tests taken yet"
                data={d.categories.map((c) => ({ label: c.name, sub: c.code, value: c.attempts, color: examColor(c.exam) }))}
              />
            </div>
          </Card>
        </div>
      </section>

      {/* Recent tests */}
      <Card className="viz-rise min-w-0">
        <CardHeader title="Recent tests" description="Last 12 started" />
        {d.recent.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted">No tests started yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {d.recent.map((r) => {
              const m = FEATURE[r.feature];
              const Icon = m.icon;
              return (
                <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white" style={{ background: m.color }}>
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{r.title}</p>
                    <p className="text-xs text-muted">
                      {m.label} · {r.question_count} questions · {formatDate(r.submitted_at ?? r.started_at)}
                    </p>
                  </div>
                  {r.status === "submitted" && r.accuracy !== null ? (
                    <div className="w-24 text-right">
                      <p className={cn("tabular text-sm font-bold", tone(r.accuracy))}>{Math.round(r.accuracy)}%</p>
                      <p className="tabular text-xs text-muted">
                        {r.score}/{r.total_marks}
                      </p>
                    </div>
                  ) : (
                    <Badge tone={r.status === "submitted" ? "neutral" : "gold"}>{r.status === "submitted" ? "submitted" : "in progress"}</Badge>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
