import type { Metadata } from "next";
import Link from "next/link";

import { CATEGORY_GUIDES } from "@/lib/category-guides";

import { HAT } from "@/lib/exam-data";

import { GuidePage, GuideSection, type Faq } from "../guide";

export const dynamic = "force-static";

const guideFor = (code: string) => CATEGORY_GUIDES.find((g) => g.code === code)?.slug ?? "";

const TITLE = "HAT Test 2027: Pattern, Categories, Past Papers and Mock Tests";
const DESCRIPTION =
  "Everything about the HEC HAT test (Higher Education Aptitude Test): paper pattern, HAT-I to HAT-IV categories and weightage, plus free HAT past papers and full mock tests on HATroom.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | HATroom` },
  description: DESCRIPTION,
  alternates: { canonical: "/hat-test" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/hat-test" },
};

const FAQS: Faq[] = [
  {
    q: "What is the HAT test?",
    a: "HAT is the Higher Education Aptitude Test run by the Education Testing Council (ETC) of the Higher Education Commission (HEC) of Pakistan. Universities use it for MS, MPhil and PhD admissions, and many scholarships ask for a HAT score.",
  },
  {
    q: "How many MCQs are in the HAT test?",
    a: "The HAT paper has 100 multiple choice questions in 120 minutes, split between Verbal (English), Analytical Reasoning and Quantitative Reasoning.",
  },
  {
    q: "Which HAT category should I choose?",
    a: "Choose the category of your degree discipline: HAT-I for engineering, computer science, maths, statistics and physics; HAT-II for management and business; HAT-III for arts, humanities, social sciences, psychology and law; HAT-IV for agriculture, biological, medical and physical sciences, education and media; and HAT-General for religious studies.",
  },
  {
    q: "Where can I practise HAT past papers for free?",
    a: "HATroom has HAT past papers and full mock tests with the official section weightage for every category. Each question has a worked solution, and your result shows your score by section.",
  },
  {
    q: "Is there negative marking in HAT?",
    a: "Check the current rules in the official HEC/ETC announcement for your session. On HATroom, practise without guessing and review every wrong answer in your Mistake Notebook.",
  },
];

export default function HatTestPage() {
  return (
    <GuidePage
      path="/hat-test"
      eyebrow="HAT test"
      title="HAT test preparation: pattern, categories and free mock tests"
      intro="The Higher Education Aptitude Test (HAT) by HEC is the entry test for MS, MPhil and PhD admissions in Pakistan. Learn the paper pattern for your category, then practise with past papers and full-length HAT mock tests."
      points={["100 MCQs in 120 minutes", "Verbal, Analytical and Quantitative sections", "HAT past papers with solutions", "Full mocks with the official weightage"]}
      faqs={FAQS}
      other={{ href: "/usat-test", label: "USAT test guide" }}
    >
      <GuideSection id="pattern" title="HAT paper pattern">
        <p>
          Every HAT paper has <b>100 MCQs</b> and lasts <b>120 minutes</b>. It tests three skills:{" "}
          <b>Verbal Reasoning</b> (English vocabulary, analogies, sentence completion and reading comprehension),{" "}
          <b>Analytical Reasoning</b> (arguments, logic puzzles and seating or ordering problems) and{" "}
          <b>Quantitative Reasoning</b> (arithmetic, algebra, geometry and data). How many questions come from each
          section depends on your category.
        </p>
      </GuideSection>

      <GuideSection id="categories" title="HAT categories and section weightage">
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Disciplines
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Verbal / Analytical / Quantitative
                </th>
              </tr>
            </thead>
            <tbody>
              {HAT.categories.map((c) => (
                <tr key={c.code} className="border-t border-slate-100">
                  <th scope="row" className="px-4 py-3 font-bold text-[#0b1a3a]">
                    <Link href={`/hat-test/${guideFor(c.code)}`} className="text-blue-700 underline-offset-2 hover:underline">
                      {c.code}
                    </Link>
                  </th>
                  <td className="px-4 py-3">{c.disciplines}</td>
                  <td className="tabular px-4 py-3 font-semibold">{c.split.map((n) => `${n}%`).join(" / ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GuideSection>

      <GuideSection id="prepare" title="How to prepare for HAT on HATroom">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <Link href="/past-papers" className="font-semibold text-blue-700 underline">Solve HAT past papers</Link> to see the real style of questions in Verbal, Analytical and Quantitative.
          </li>
          <li>
            <b>Practise one section at a time</b>, for example only Analytical Reasoning, until your accuracy improves.
          </li>
          <li>
            <Link href="/mock-tests" className="font-semibold text-blue-700 underline">Sit full HAT mock tests</Link> with the 120-minute timer and the weightage of your category.
          </li>
          <li>
            <b>Read the worked solution</b> for every question, and revise your wrong answers in the Mistake Notebook.
          </li>
          <li>
            <b>Follow a study plan</b> up to your test date, with lessons and flashcards for vocabulary and formulas.
          </li>
        </ul>
      </GuideSection>
      <GuideSection id="more" title="More guides">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <Link href="/hat-passing-marks" className="font-semibold text-blue-700 underline">
              HAT passing marks
            </Link>
          </li>
          <li>
            <Link href="/hat-vs-gat" className="font-semibold text-blue-700 underline">
              HAT vs GAT
            </Link>
          </li>
        </ul>
      </GuideSection>
    </GuidePage>
  );
}
