import type { Metadata } from "next";
import { Award, Check, Crown, KeyRound, Lock, LogOut, Settings2, UserRound } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { GoalForm } from "@/features/account/account-forms";
import { LeaveAccount } from "@/features/account/delete-account";
import { PasswordForm, ProfileForm } from "@/features/auth/profile-forms";
import { pageApi, requireUser } from "@/lib/api/server";
import type { Overview } from "@/lib/api/types";
import { HUES, type Hue } from "@/lib/palette";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "My Account" };

export default async function AccountPage() {
  const [me, ov] = await Promise.all([
    requireUser("/account"),
    pageApi<Overview>("/me/overview"),
  ]);
  const earned = ov.achievements.filter((a) => a.earned).length;

  return (
    <>
      <PageHeader eyebrow="My Account" title={me.full_name} description={`${me.email} · member since ${formatDate(me.created_at)}`} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Section id="track" icon={<Lock className="h-5 w-5" aria-hidden />} hue={HUES.blue} title="Test track" sub={`Currently ${me.preferred_category_name ?? me.preferred_category}`}>
          <p className="text-sm leading-relaxed text-ink-soft">
            Your test and category are fixed for this account. To choose a different track, sign up with another
            email address, such as a different Gmail account. To reuse this email, delete your profile and sign up again.
          </p>
          <p className="mt-2 text-sm font-semibold text-danger">
            Deleting your profile permanently removes your progress, payment records and Premium access.
          </p>
        </Section>

        <Section id="plan" icon={<Crown className="h-5 w-5" aria-hidden />} hue={HUES.orange} title="Plan" sub="Your subscription">
          <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-lg font-extrabold text-forest-950">Free plan</p>
              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">Active</span>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
              {["Unlimited practice and quizzes", "Full mock tests and essays", "Mistake Notebook and progress tracking"].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden /> {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 rounded-2xl border border-dashed border-amber-200 bg-amber-50/60 p-4">
            <p className="flex items-center gap-2 font-bold text-forest-950">
              <Crown className="h-4 w-4 text-amber-600" aria-hidden /> Premium
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-700">Coming soon</span>
            </p>
            <p className="mt-1 text-sm text-muted">Study plans, full lesson library and flashcards. Everything you use today stays free.</p>
          </div>
        </Section>

        <Section id="preferences" icon={<Settings2 className="h-5 w-5" aria-hidden />} hue={HUES.emerald} title="Preferences" sub="Your daily goal drives the dashboard rings and streak">
          <GoalForm current={me.daily_goal} />
        </Section>

        <Section id="achievements" icon={<Award className="h-5 w-5" aria-hidden />} hue={HUES.violet} title="Achievements" sub={`${earned} of ${ov.achievements.length} earned`}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {ov.achievements.map((a) => (
              <li key={a.key} className={cn("flex items-center gap-3 rounded-2xl border p-4", a.earned ? "border-amber-200 bg-linear-to-br from-amber-50 to-white shadow-card" : "border-line bg-paper")}>
                <span
                  className={cn(
                    "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
                    a.earned ? "bg-amber-600 text-white shadow-sm ring-4 ring-amber-100" : "bg-sage-100 text-sage-500",
                  )}
                >
                  {a.earned ? <Award className="h-5 w-5" aria-hidden /> : <Lock className="h-4 w-4" aria-hidden />}
                </span>
                <span className="min-w-0">
                  <span className={cn("block text-sm font-bold", a.earned ? "text-forest-950" : "text-ink-soft")}>{a.title}</span>
                  <span className="block text-xs text-muted">{a.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="profile" icon={<UserRound className="h-5 w-5" aria-hidden />} hue={HUES.sky} title="Personal details">
          <ProfileForm me={me} />
        </Section>

        <Section id="password" icon={<KeyRound className="h-5 w-5" aria-hidden />} hue={HUES.rose} title={me.has_password === false ? "Set a password" : "Change password"} sub={me.has_password === false ? "Optional: log in with email too" : "Other devices will be signed out"}>
          <PasswordForm hasPassword={me.has_password !== false} />
        </Section>

        {me.role !== "admin" && (
          <Section id="leave" icon={<LogOut className="h-5 w-5" aria-hidden />} hue={HUES.rose} title="Log out or delete profile">
            <LeaveAccount email={me.email} hasPassword={me.has_password !== false} premium={Boolean(me.is_premium)} />
          </Section>
        )}
      </div>
    </>
  );
}

function Section({
  id,
  icon,
  hue,
  title,
  sub,
  children,
}: {
  id: string;
  icon: React.ReactNode;
  hue: Hue;
  title: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <Card id={id} className="relative scroll-mt-20 overflow-hidden rounded-2xl">
      <div className={cn("flex items-center gap-3 border-b px-4 py-4 sm:px-5", hue.soft, hue.softBorder)}>
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl text-white shadow-sm", hue.grad)}>{icon}</span>
        <div className="min-w-0">
          <h2 className="text-base font-bold">{title}</h2>
          {sub && <p className="mt-0.5 text-sm text-ink-soft">{sub}</p>}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </Card>
  );
}
