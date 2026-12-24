import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { guideBySlug, guidesFor, type CategoryGuide } from "@/lib/category-guides";

import { GuidePage, GuideSection, type Faq } from "./guide";

const base = (g: CategoryGuide) => (g.exam === "HAT" ? "/hat-test" : "/usat-test");
const total = (g: CategoryGuide) => g.sections.reduce((n, s) => n + s.mcqs, 0);
const timing = (g: CategoryGuide) =>
  g.exam === "HAT" ? "100 MCQs in 120 minutes" : "75 MCQs in 100 minutes, then 2 essays in 40 minutes";

export function categoryMetadata(slug: string, exam: "HAT" | "USAT"): Metadata {
  const g = guideBySlug(slug);
  if (!g || g.exam !== exam) return {};
  const title = `${g.code} Test: Syllabus, Paper Pattern, Past Papers and Mock Tests`;
  const description = `${g.name} guide: ${timing(g)}, ${g.sections
    .map((s) => `${s.name.split(" (")[0]} ${s.mcqs}`)
    .join(", ")} MCQs. Full syllabus, preparation tips, and free ${g.code} past papers and mock tests on HATroom.`;
  const path = `${base(g)}/${g.slug}`;
  return {
    title: { absolute: `${title} | HATroom` },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path },
  };
}

export function CategoryGuidePage({ slug, exam }: { slug: string; exam: "HAT" | "USAT" }) {
  const g = guideBySlug(slug);
  if (!g || g.exam !== exam) notFound();
  const others = guidesFor(exam).filter((o) => o.slug !== g.slug);
  const largest = [...g.sections].sort((a, b) => b.mcqs - a.mcqs)[0];

  const faqs: Faq[] = [
    { q: `Who should take ${g.code}?`, a: g.who },
    {
      q: `What is the ${g.code} paper pattern?`,
      a: `${g.code} has ${timing(g)}. The MCQs are: ${g.sections.map((s) => `${s.name} ${s.mcqs}`).join(", ")}.`,
    },
    {
      q: `Which section of ${g.code} has the most questions?`,
      a: `${largest.name}, with ${largest.mcqs} of the ${total(g)} MCQs. Give it the most practice time.`,
    },
    {
      q: `Where can I practise ${g.code} past papers and mock tests?`,
      a: `On HATroom you can solve ${g.code} past papers, practise each section and subject, and sit full ${g.code} mock tests with the official weightage. Every MCQ has a worked solution.`,
    },
  ];

  return (
    <GuidePage
      path={`${base(g)}/${g.slug}`}
      eyebrow={g.code}
      crumbs={[{ href: base(g), label: `${exam} test` }]}
      title={`${g.code} test preparation: syllabus, pattern and mock tests`}
      intro={`${g.who} Here is the ${g.code} paper pattern, what each section covers, and how to prepare with past papers and full mock tests.`}
      points={[timing(g), `${largest.name.split(" (")[0]}: ${largest.mcqs} MCQs`, `${g.code} past papers with solutions`, "Full mocks with the official weightage"]}
      faqs={faqs}
      other={{ href: base(g), label: `All ${exam} categories` }}
    >
      <GuideSection id="pattern" title={`${g.code} paper pattern`}>
        <p>
          The {g.code} paper has <b>{timing(g)}</b>. These are the sections and how many MCQs each one has:
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[22rem] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Section
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  MCQs
                </th>
              </tr>
            </thead>
            <tbody>
              {g.sections.map((s) => (
                <tr key={s.name} className="border-t border-slate-100">
                  <th scope="row" className="px-4 py-3 font-semibold text-[#0b1a3a]">
                    {s.name}
                  </th>
                  <td className="tabular px-4 py-3 text-right font-bold">{s.mcqs}</td>
                </tr>
              ))}
              <tr className="border-t border-slate-200 bg-slate-50">
                <th scope="row" className="px-4 py-3 font-bold text-[#0b1a3a]">
                  Total
                </th>
                <td className="tabular px-4 py-3 text-right font-extrabold">{total(g)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        {exam === "USAT" && <p>After the MCQs you write two short essays in English, in 40 minutes.</p>}
      </GuideSection>

      <GuideSection id="syllabus" title={`${g.code} syllabus by section`}>
        <div className="grid gap-4 sm:grid-cols-2">
          {g.sections.map((s) => (
            <div key={s.name} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-[#0b1a3a]">
                {s.name} <span className="tabular font-semibold text-slate-500">· {s.mcqs} MCQs</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.topics.join(", ")}.</p>
            </div>
          ))}
        </div>
      </GuideSection>

      <GuideSection id="tips" title={`How to prepare for ${g.code}`}>
        <ul className="list-disc space-y-2 pl-5">
          {g.tips.map((t) => (
            <li key={t}>{t}</li>
          ))}
          <li>
            Solve{" "}
            <Link href="/past-papers" className="font-semibold text-blue-700 underline">
              {g.code} past papers
            </Link>{" "}
            and sit a{" "}
            <Link href="/mock-tests" className="font-semibold text-blue-700 underline">
              full mock test
            </Link>{" "}
            every week on HATroom, then read the worked solution for each
            wrong answer.
          </li>
        </ul>
        <p>
          Programmes in this category: {g.disciplines.join(", ")}.
        </p>
      </GuideSection>

      <GuideSection id="other" title={`Other ${exam} categories`}>
        <ul className="flex flex-wrap gap-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link
                href={`${base(o)}/${o.slug}`}
                className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#0b1a3a] hover:border-blue-300 hover:text-blue-700"
              >
                {o.name}
              </Link>
            </li>
          ))}
        </ul>
      </GuideSection>
    </GuidePage>
  );
}
