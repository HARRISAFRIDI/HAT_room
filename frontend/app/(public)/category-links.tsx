import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { guidesFor, type CategoryGuide } from "@/lib/category-guides";
import { cn } from "@/lib/utils";

type ExamCode = CategoryGuide["exam"];

export const examPath = (exam: ExamCode) => (exam === "HAT" ? "/hat-test" : "/usat-test");
export const categoryPath = (g: CategoryGuide) => `${examPath(g.exam)}/${g.slug}`;

/** What sets this category apart: the section split for HAT, the subjects for USAT. */
function split(g: CategoryGuide) {
  const sections = g.exam === "HAT" ? g.sections : g.sections.slice(2);
  return sections.map((s) => `${s.name.replace(/ Reasoning.*/, "")} ${s.mcqs}`).join(" · ");
}

/** Cards linking to every category guide of one test (plain links, no JavaScript needed). */
export function CategoryCards({ exam, className }: { exam: ExamCode; className?: string }) {
  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {guidesFor(exam).map((g) => (
        <li key={g.slug}>
          <Link
            href={categoryPath(g)}
            className="group flex h-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 transition-colors hover:border-forest-600 hover:bg-forest-50"
          >
            <span>
              <span className="block font-bold text-[#0b1a3a]">{g.name}</span>
              <span className="tabular mt-0.5 block text-sm text-ink-soft">{split(g)}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-forest-700 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
