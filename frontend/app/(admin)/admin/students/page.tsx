import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Badge, Card, CardHeader, EmptyState, StatTile } from "@/components/ui/card";
import { buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { ActionButton } from "@/features/admin/action-button";
import { Columns, Donut, HBars, Legend } from "@/features/admin/charts";
import { examColor, FEATURE, foldSlices, shortDay, timeAgo, type FeatureKey } from "@/features/admin/student-meta";
import { getMe, pageApi } from "@/lib/api/server";
import type { Page } from "@/lib/api/types";
import { cn, formatDate } from "@/lib/utils";

interface Student {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  city: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
  last_login_at: string | null;
  last_active_at: string | null;
  attempts: number;
  is_super_admin: boolean;
  exam: string | null;
  category: string | null;
  category_name: string | null;
  avg_accuracy: number | null;
  features: FeatureKey[];
  first_feature: FeatureKey | null;
}

interface Summary {
  students: number;
  new_7d: number;
  active_7d: number;
  engaged: number;
  by_exam: { exam: string; count: number }[];
  by_category: { code: string; name: string; exam: string; count: number }[];
  features: { key: FeatureKey; label: string; students: number; uses: number }[];
  first_choice: { key: FeatureKey; label: string; count: number }[];
  signups: { day: string; count: number }[];
}

const fmt = (n: number) => n.toLocaleString("en-US");

function scoreTone(v: number) {
  return v >= 70 ? "text-success" : v >= 40 ? "text-gold-700" : "text-danger";
}

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const sp = await searchParams;
  const qs = new URLSearchParams({ page: sp.page ?? "1", page_size: "25" });
  if (sp.q) qs.set("q", sp.q);
  const [data, s, me] = await Promise.all([
    pageApi<Page<Student>>(`/admin/students?${qs}`, {}, "/admin/students"),
    pageApi<Summary>("/admin/students/summary", {}, "/admin/students"),
    getMe(),
  ]);

  const examSlices = s.by_exam.map((e) => ({
    label: e.exam === "None" ? "Not chosen yet" : e.exam,
    value: e.count,
    color: examColor(e.exam),
  }));
  const firstSlices = foldSlices(
    s.first_choice.map((f) => ({ label: FEATURE[f.key].label, value: f.count, color: FEATURE[f.key].color })),
  );
  const reach = [...s.features]
    .sort((a, b) => b.students - a.students)
    .map((f) => ({
      label: f.label,
      value: f.students,
      sub: f.uses ? `${fmt(f.uses)} use${f.uses === 1 ? "" : "s"}` : undefined,
      display: `${fmt(f.students)} · ${s.students ? Math.round((f.students / s.students) * 100) : 0}%`,
    }));
  const exams = [...new Set(s.by_category.map((c) => c.exam))];
  const signups7 = s.signups.slice(-7).reduce((a, d) => a + d.count, 0);

  return (
    <>
      <PageHeader eyebrow="Users" title="Students" description="What every student chose, what they use and how they are doing." />

      {/* KPIs */}
      <section className="viz-rise mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Students" value={fmt(s.students)} sub={`+${fmt(s.new_7d)} this week`} />
        <StatTile label="Active in last 7 days" value={fmt(s.active_7d)} sub={`${s.students ? Math.round((s.active_7d / s.students) * 100) : 0}% of students`} tone="success" />
        <StatTile label="Used a feature" value={fmt(s.engaged)} sub={`${fmt(s.students - s.engaged)} only signed up`} tone="gold" />
        <StatTile label="Sign-ups, 30 days" value={fmt(s.signups.reduce((a, d) => a + d.count, 0))} sub={`${fmt(signups7)} in the last 7 days`} />
      </section>

      {/* Charts */}
      <section className="mb-5 grid gap-4 lg:grid-cols-3">
        <Card className="viz-rise min-w-0">
          <CardHeader title="Test chosen" description="HAT or USAT, from onboarding" />
          <div className="p-5">
            <Donut data={examSlices} centerLabel="students" stacked />
          </div>
        </Card>
        <Card className="viz-rise min-w-0" style={{ animationDelay: "80ms" }}>
          <CardHeader title="First thing they open" description="The first feature each student used" />
          <div className="p-5">
            {firstSlices.length ? <Donut data={firstSlices} centerLabel="students" stacked /> : <p className="py-10 text-center text-sm text-muted">No activity yet</p>}
          </div>
        </Card>
        <Card className="viz-rise min-w-0" style={{ animationDelay: "160ms" }}>
          <CardHeader title="Feature reach" description="Students who used each feature" />
          <div className="p-5">
            <HBars data={reach} max={Math.max(1, s.students)} />
          </div>
        </Card>
      </section>

      <section className="mb-6 grid gap-4 lg:grid-cols-5">
        <Card className="viz-rise min-w-0 lg:col-span-2">
          <CardHeader
            title="Category chosen"
            description="The HAT or USAT category each student prepares for"
            action={<Legend items={exams.map((e) => ({ label: e, color: examColor(e) }))} />}
          />
          <div className="max-h-[320px] overflow-y-auto p-5">
            <HBars
              data={s.by_category.map((c) => ({ label: c.name, sub: c.code, value: c.count, color: examColor(c.exam) }))}
              empty="No student has chosen a category yet"
            />
          </div>
        </Card>
        <Card className="viz-rise min-w-0 lg:col-span-3">
          <CardHeader title="Sign-ups" description="New students per day, last 30 days (Pakistan time)" />
          <div className="p-5">
            <Columns data={s.signups.map((d) => ({ key: d.day, label: shortDay(d.day), value: d.count }))} unit={["sign-up", "sign-ups"]} />
          </div>
        </Card>
      </section>

      <form className="mb-4 flex gap-2">
        <Input name="q" defaultValue={sp.q ?? ""} placeholder="Search name or email…" aria-label="Search students" />
        <button type="submit" className={buttonClass("primary", "md")}>Search</button>
      </form>
      <Card className="min-w-0">
        {data.items.length === 0 ? (
          <EmptyState title="No students found" />
        ) : (
          <div className="relative max-w-full overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead className="border-b border-line bg-paper text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Test &amp; category</th>
                  <th className="px-4 py-3 font-semibold">Uses</th>
                  <th className="px-4 py-3 font-semibold">Opened first</th>
                  <th className="px-4 py-3 text-right font-semibold">Tests</th>
                  <th className="px-4 py-3 text-right font-semibold">Avg score</th>
                  <th className="px-4 py-3 font-semibold">Last active</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.items.map((st) => (
                  <tr key={st.id} className="transition-colors hover:bg-paper/60">
                    <td className="px-4 py-3">
                      <Link href={`/admin/students/${st.id}`} className="group flex items-center gap-1 font-semibold text-forest-950 hover:text-forest-700">
                        {st.full_name}
                        <ChevronRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                      </Link>
                      <span className="block text-xs text-ink-soft">{st.email}</span>
                      <span className="block text-xs text-muted">
                        {[st.phone, st.city, `joined ${formatDate(st.created_at)} PKT`].filter(Boolean).join(" · ")}
                      </span>
                      {st.is_super_admin ? (
                        <Badge tone="success" className="mt-1">super admin</Badge>
                      ) : (
                        st.role === "admin" && <Badge tone="gold" className="mt-1">admin</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {st.exam ? (
                        <>
                          <span
                            className="inline-flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-xs font-bold text-ink"
                          >
                            <span className="h-2 w-2 rounded-full" style={{ background: examColor(st.exam) }} aria-hidden />
                            {st.exam}
                          </span>
                          <span className="mt-1 block max-w-[200px] text-xs text-ink-soft">{st.category_name ?? "No category yet"}</span>
                        </>
                      ) : (
                        <span className="text-xs text-muted">Not chosen</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {st.features.length ? (
                        <div className="flex max-w-[200px] flex-wrap gap-1">
                          {st.features.map((f) => (
                            <span key={f} className="inline-flex items-center gap-1 rounded-full bg-paper px-1.5 py-0.5 text-[11px] font-medium text-ink-soft" title={FEATURE[f].label}>
                              <span className="h-1.5 w-1.5 rounded-full" style={{ background: FEATURE[f].color }} aria-hidden />
                              {FEATURE[f].label}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-muted">Nothing yet</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {st.first_feature ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                          <span className="h-2 w-2 rounded-full" style={{ background: FEATURE[st.first_feature].color }} aria-hidden />
                          {FEATURE[st.first_feature].label}
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td className="tabular px-4 py-3 text-right font-semibold">{st.attempts}</td>
                    <td className={cn("tabular px-4 py-3 text-right font-bold", st.avg_accuracy !== null ? scoreTone(st.avg_accuracy) : "text-muted")}>
                      {st.avg_accuracy !== null ? `${Math.round(st.avg_accuracy)}%` : "-"}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-soft">
                      {st.last_active_at ? (
                        <time dateTime={st.last_active_at}>
                          {timeAgo(st.last_active_at, { relativeOnly: true })}
                          <span className="mt-1 block text-muted">{formatDate(st.last_active_at)} PKT</span>
                        </time>
                      ) : "Never"}
                    </td>
                    <td className="px-4 py-3">
                      {st.id === me?.id ? (
                        <span className="text-xs text-muted">You</span>
                      ) : st.is_super_admin ? (
                        <span className="text-xs text-muted">Super admin</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          <Link href={`/admin/students/${st.id}`} className={buttonClass("secondary", "sm")}>
                            View
                          </Link>
                          <ActionButton
                            path={`/admin/students/${st.id}`}
                            method="PATCH"
                            body={{ is_active: !st.is_active }}
                            variant={st.is_active ? "ghost" : "primary"}
                            confirmText={st.is_active ? `Disable ${st.full_name}'s account?` : undefined}
                          >
                            {st.is_active ? "Disable" : "Enable"}
                          </ActionButton>
                          {me?.is_super_admin && (
                            <ActionButton
                              path={`/admin/students/${st.id}`}
                              method="PATCH"
                              body={{ role: st.role === "admin" ? "student" : "admin" }}
                              variant="ghost"
                              confirmText={
                                st.role === "admin"
                                  ? `Remove admin access from ${st.full_name}?`
                                  : `Make ${st.full_name} an admin? They will be able to manage all questions, tests and students.`
                              }
                            >
                              {st.role === "admin" ? "Remove admin" : "Make admin"}
                            </ActionButton>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Pagination page={data.page} pageSize={data.page_size} total={data.total} basePath="/admin/students" params={{ q: sp.q }} />
    </>
  );
}
