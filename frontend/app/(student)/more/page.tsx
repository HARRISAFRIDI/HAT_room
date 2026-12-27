import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookMarked, CalendarDays, FileText, HelpCircle, History, LayoutList, Megaphone, MessageSquareHeart } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { requireUser } from "@/lib/api/server";
import { hueAt } from "@/lib/palette";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "More" };

export default async function MorePage() {
  const me = await requireUser("/more");
  const exam = (me.target_exam ?? "HAT").toLowerCase();
  const items = [
    { href: "/history", label: "My history", body: "Every practice session, quiz and mock with its score.", icon: History },
    { href: `/prepare/${exam}`, label: "Test structure", body: `${me.target_exam} categories, sections, number of MCQs and timing.`, icon: LayoutList },
    { href: "/past-papers", label: "Past papers", body: "Solve real papers for your category, timed like the test.", icon: FileText },
    { href: "/learn", label: "Learn", body: "Lessons with tips, tricks and worked examples.", icon: BookMarked },
    { label: "Test syllabus", body: "Topic-by-topic syllabus for your category.", icon: BookMarked, soon: true },
    { href: "/announcements#dates", label: "Test dates", body: "Upcoming test dates and registration deadlines.", icon: CalendarDays },
    { href: "/announcements", label: "Announcements", body: "News and updates from the HATroom team.", icon: Megaphone },
    { label: "Guides & FAQs", body: "How the tests work, scoring, and preparation tips.", icon: HelpCircle, soon: true },
    { label: "Feedback", body: "Tell us what to improve or report a wrong question.", icon: MessageSquareHeart, soon: true },
  ];
  return (
    <>
      <PageHeader eyebrow="Resources" title="More" description="Your history, test information and student resources." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((it, i) => {
          const hue = hueAt(i);
          const inner = (
            <>
              <span className={cn("flex items-center gap-3 px-4 py-4 sm:p-5", it.soon ? "bg-sage-100 text-ink-soft" : hue.soft)}>
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", it.soon ? "bg-surface" : cn(hue.grad, "text-white shadow-sm"))}>
                  <it.icon className="size-5" aria-hidden />
                </span>
                <span className="flex-1 text-base font-extrabold tracking-tight text-forest-950">{it.label}</span>
                {it.soon ? (
                  <span className="rounded-full bg-surface px-2 py-1 text-xs font-semibold">Soon</span>
                ) : (
                  <ArrowRight className={cn("size-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1", hue.text)} aria-hidden />
                )}
              </span>
              <span className="block px-4 py-4 text-sm leading-relaxed text-ink-soft sm:px-5">{it.body}</span>
            </>
          );
          const cls = "group block overflow-hidden rounded-2xl border border-line bg-surface";
          return it.href ? (
            <Link key={it.label} href={it.href} className={cn(cls, "shadow-card transition-shadow", hue.hover)}>
              {inner}
            </Link>
          ) : (
            <div key={it.label} className={cn(cls, "border-dashed")} aria-disabled>
              {inner}
            </div>
          );
        })}
      </div>
    </>
  );
}
