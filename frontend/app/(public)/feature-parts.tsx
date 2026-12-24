import type { Metadata } from "next";
import Link from "next/link";

import { CategoryCards } from "./category-links";
import { GuideSection } from "./guide";

const inline = "font-semibold text-blue-700 underline";

/** The public feature pages. Three share their address with a student page: see proxy.ts. */
export const FEATURES = [
  { href: "/past-papers", label: "Past papers", body: "Solve earlier HAT and USAT papers under test timing." },
  { href: "/mock-tests", label: "Full mock tests", body: "A complete paper with the official weightage and timer." },
  { href: "/practice", label: "Practice by subject", body: "Drill one section or subject until it is quick." },
  { href: "/learn", label: "Lessons and tricks", body: "Short lessons with worked examples and shortcuts." },
];

export function featureMetadata(path: string, title: string, description: string): Metadata {
  return {
    title: { absolute: `${title} | HATroom` },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
  };
}

export interface Sample {
  section: string;
  question: string;
  options: string[];
  /** Index of the correct option. */
  answer: number;
  solution: string;
}

/** Example MCQs a visitor can try without an account. */
export function SampleQuestions({ items }: { items: Sample[] }) {
  return (
    <ol className="space-y-4">
      {items.map((s) => (
        <li key={s.question} className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-semibold text-forest-700">{s.section}</p>
          <p className="mt-1 font-semibold text-[#0b1a3a]">{s.question}</p>
          <ol className="mt-3 grid gap-2 sm:grid-cols-2">
            {s.options.map((o, i) => (
              <li key={o} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <b className="mr-2">{"ABCD"[i]}.</b>
                {o}
              </li>
            ))}
          </ol>
          <details className="mt-3">
            <summary className="w-fit py-2 text-sm font-bold text-blue-700">Show answer and solution</summary>
            <p className="mt-1 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
              <b>
                {"ABCD"[s.answer]}. {s.options[s.answer]}.
              </b>{" "}
              {s.solution}
            </p>
          </details>
        </li>
      ))}
    </ol>
  );
}

/** Closing links of a feature page: every category guide, and the other features. */
export function FeatureLinks({ path, what }: { path: string; what: string }) {
  return (
    <>
      <GuideSection id="hat" title={`HAT ${what} by category`}>
        <CategoryCards exam="HAT" />
      </GuideSection>
      <GuideSection id="usat" title={`USAT ${what} by category`}>
        <CategoryCards exam="USAT" />
      </GuideSection>
      <GuideSection id="more" title="More ways to prepare">
        <ul className="list-disc space-y-2 pl-5">
          {FEATURES.filter((f) => f.href !== path).map((f) => (
            <li key={f.href}>
              <Link href={f.href} className={inline}>
                {f.label}
              </Link>
              : {f.body}
            </li>
          ))}
        </ul>
      </GuideSection>
    </>
  );
}
