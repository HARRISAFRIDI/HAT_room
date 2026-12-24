import type { Metadata } from "next";
import Link from "next/link";

import { CATEGORY_GUIDES } from "@/lib/category-guides";

import { USAT } from "@/lib/exam-data";

import { GuidePage, GuideSection, type Faq } from "../guide";

export const dynamic = "force-static";

const guideFor = (code: string) => CATEGORY_GUIDES.find((g) => g.code === code)?.slug ?? "";

const TITLE = "USAT Test 2027: Pattern, Categories, Past Papers and Mock Tests";
const DESCRIPTION =
  "Everything about the HEC USAT test (Undergraduate Studies Admission Test): paper pattern, USAT-E, M, CS, GS, COM and A categories, essays, plus free USAT past papers and mock tests on HATroom.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | HATroom` },
  description: DESCRIPTION,
  alternates: { canonical: "/usat-test" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/usat-test" },
};

const FAQS: Faq[] = [
  {
    q: "What is the USAT test?",
    a: "USAT is the Undergraduate Studies Admission Test run by the Education Testing Council (ETC) of the Higher Education Commission (HEC) of Pakistan. It is used for BS and other undergraduate admissions, and many scholarships ask for a USAT score.",
  },
  {
    q: "What is the USAT paper pattern?",
    a: "USAT has 75 MCQs in 100 minutes, followed by 2 essays in 40 minutes. The MCQs cover Verbal Reasoning, Quantitative Reasoning and the subjects of your category.",
  },
  {
    q: "Which USAT category should I choose?",
    a: "Choose by your intermediate group: USAT-E for pre-engineering, USAT-M for pre-medical, USAT-CS for computer science (ICS), USAT-GS for general science, USAT-COM for commerce and USAT-A for arts and humanities.",
  },
  {
    q: "Where can I practise USAT past papers and essays?",
    a: "HATroom has USAT past papers, subject practice and full mock tests for every category, including the essay part. Every MCQ has a worked solution.",
  },
];

export default function UsatTestPage() {
  return (
    <GuidePage
      path="/usat-test"
      eyebrow="USAT test"
      title="USAT test preparation: pattern, categories and free mock tests"
      intro="The Undergraduate Studies Admission Test (USAT) by HEC is used for BS admissions and scholarships in Pakistan. Learn the pattern for your category, then practise with USAT past papers, subject MCQs and full mock tests."
      points={["75 MCQs in 100 minutes", "2 essays in 40 minutes", "USAT past papers with solutions", "Full mocks for every category"]}
      faqs={FAQS}
      other={{ href: "/hat-test", label: "HAT test guide" }}
    >
      <GuideSection id="pattern" title="USAT paper pattern">
        <p>
          The USAT has <b>75 MCQs in 100 minutes</b>, then <b>2 essays in 40 minutes</b>. The MCQs test Verbal
          Reasoning (English), Quantitative Reasoning (maths) and the subjects of your category, from your
          intermediate or A-level syllabus. The essays check how clearly you write in English.
        </p>
      </GuideSection>

      <GuideSection id="categories" title="USAT categories and subjects">
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Subject MCQs
                </th>
              </tr>
            </thead>
            <tbody>
              {USAT.categories.map((c) => (
                <tr key={c.code} className="border-t border-slate-100">
                  <th scope="row" className="px-4 py-3 font-bold text-[#0b1a3a]">
                    <Link href={`/usat-test/${guideFor(c.code)}`} className="text-blue-700 underline-offset-2 hover:underline">
                      {c.code}
                    </Link>
                  </th>
                  <td className="px-4 py-3">{c.subjects}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GuideSection>

      <GuideSection id="prepare" title="How to prepare for USAT on HATroom">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <Link href="/past-papers" className="font-semibold text-blue-700 underline">Solve USAT past papers</Link> for your category to learn the level of the questions.
          </li>
          <li>
            <b>Practise subject by subject</b>, for example Physics or Biology, and read the solution after each answer.
          </li>
          <li>
            <Link href="/mock-tests" className="font-semibold text-blue-700 underline">Sit full USAT mock tests</Link> with the real timer, including the essay part.
          </li>
          <li>
            <b>Learn with short lessons</b> and flashcards, then revise your wrong answers in the Mistake Notebook.
          </li>
        </ul>
      </GuideSection>
      <GuideSection id="more" title="More guides">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <Link href="/usat-registration" className="font-semibold text-blue-700 underline">
              How to register for USAT
            </Link>
          </li>
        </ul>
      </GuideSection>
    </GuidePage>
  );
}
