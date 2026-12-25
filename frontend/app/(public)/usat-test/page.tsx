import type { Metadata } from "next";
import { Atom, BookOpenText, Calculator, GraduationCap, PenLine, ScrollText, Target, Timer } from "lucide-react";

import { EXAM_TONE, GlassCategories, GlassInfo, GlassLink, InlineLink } from "../glass";
import { GuidePage, GuideSection, type Faq } from "../guide";

export const dynamic = "force-static";

const { accent, hover } = EXAM_TONE.USAT;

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
      glass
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
          The USAT has <b className="text-white">75 MCQs in 100 minutes</b>, then <b className="text-white">2 essays in 40 minutes</b>.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <GlassInfo icon={BookOpenText} title="Verbal Reasoning" accent={accent}>
            English: 20 MCQs in every category.
          </GlassInfo>
          <GlassInfo icon={Calculator} title="Quantitative Reasoning" accent={accent}>
            Maths: 25 MCQs in every category.
          </GlassInfo>
          <GlassInfo icon={Atom} title="Your subjects" accent={accent}>
            30 MCQs from your intermediate or A-level syllabus.
          </GlassInfo>
          <GlassInfo icon={PenLine} title="Two essays" accent={accent}>
            They check how clearly you write in English.
          </GlassInfo>
        </ul>
      </GuideSection>

      <GuideSection id="categories" title="USAT categories and subjects">
        <p>These are the 30 subject MCQs of each category.</p>
        <GlassCategories exam="USAT" className="lg:grid-cols-3" />
      </GuideSection>

      <GuideSection id="prepare" title="How to prepare for USAT on HATroom">
        <ul className="grid gap-3 sm:grid-cols-2">
          <GlassInfo icon={ScrollText} title="Solve USAT past papers" accent={accent}>
            Do the papers for your category to learn the level of the questions.{" "}
            <InlineLink href="/past-papers">About past papers</InlineLink>
          </GlassInfo>
          <GlassInfo icon={Timer} title="Sit full USAT mock tests" accent={accent}>
            Use the real timer, including the essay part.{" "}
            <InlineLink href="/mock-tests">How mock tests work</InlineLink>
          </GlassInfo>
          <GlassInfo icon={Target} title="Practise subject by subject" accent={accent}>
            For example Physics or Biology, and read the solution after each answer.
          </GlassInfo>
          <GlassInfo icon={GraduationCap} title="Learn with short lessons" accent={accent}>
            Add flashcards, then revise your wrong answers in the Mistake Notebook.
          </GlassInfo>
        </ul>
      </GuideSection>

      <GuideSection id="more" title="More guides">
        <ul className="grid gap-3 sm:grid-cols-2">
          <li>
            <GlassLink href="/usat-registration" title="How to register for USAT" body="Apply on the HEC portal, pay the fee and get your slip." hover={hover} />
          </li>
          <li>
            <GlassLink href="/hat-test" title="HAT test guide" body="For MS, MPhil and PhD admission." hover={hover} />
          </li>
        </ul>
      </GuideSection>
    </GuidePage>
  );
}
