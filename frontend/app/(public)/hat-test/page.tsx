import type { Metadata } from "next";
import { BookOpenText, Brain, Calculator, CalendarCheck, CheckCheck, ScrollText, Target, Timer } from "lucide-react";

import { HAT } from "@/lib/exam-data";

import { EXAM_TONE, GlassCategories, GlassInfo, GlassLink, InlineLink } from "../glass";
import { GuidePage, GuideSection, type Faq } from "../guide";

export const dynamic = "force-static";

const { accent, hover } = EXAM_TONE.HAT;
const DISCIPLINES = Object.fromEntries(HAT.categories.map((c) => [c.code, c.disciplines]));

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
      glass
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
          Every HAT paper has <b className="text-white">100 MCQs</b> and lasts <b className="text-white">120 minutes</b>. It tests three skills:
        </p>
        <ul className="grid gap-3 md:grid-cols-3">
          <GlassInfo icon={BookOpenText} title="Verbal Reasoning" accent={accent}>
            English vocabulary, analogies, sentence completion and reading comprehension.
          </GlassInfo>
          <GlassInfo icon={Brain} title="Analytical Reasoning" accent={accent}>
            Arguments, logic puzzles and seating or ordering problems.
          </GlassInfo>
          <GlassInfo icon={Calculator} title="Quantitative Reasoning" accent={accent}>
            Arithmetic, algebra, geometry and data.
          </GlassInfo>
        </ul>
        <p>How many questions come from each section depends on your category.</p>
      </GuideSection>

      <GuideSection id="categories" title="HAT categories and section weightage">
        <GlassCategories exam="HAT" details={DISCIPLINES} className="lg:grid-cols-6 lg:[&>li]:col-span-2 lg:[&>li:nth-child(n+4)]:col-span-3" />
      </GuideSection>

      <GuideSection id="prepare" title="How to prepare for HAT on HATroom">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <GlassInfo icon={ScrollText} title="Solve HAT past papers" accent={accent} className="lg:col-span-3">
            See the real style of questions in Verbal, Analytical and Quantitative.{" "}
            <InlineLink href="/past-papers">About past papers</InlineLink>
          </GlassInfo>
          <GlassInfo icon={Timer} title="Sit full HAT mock tests" accent={accent} className="lg:col-span-3">
            Use the 120-minute timer and the weightage of your category.{" "}
            <InlineLink href="/mock-tests">How mock tests work</InlineLink>
          </GlassInfo>
          <GlassInfo icon={Target} title="Practise one section at a time" accent={accent} className="lg:col-span-2">
            For example only Analytical Reasoning, until your accuracy improves.
          </GlassInfo>
          <GlassInfo icon={CheckCheck} title="Read the worked solution" accent={accent} className="lg:col-span-2">
            Do this for every question, and revise your wrong answers in the Mistake Notebook.
          </GlassInfo>
          <GlassInfo icon={CalendarCheck} title="Follow a study plan" accent={accent} className="sm:col-span-2">
            Work up to your test date, with lessons and flashcards for vocabulary and formulas.
          </GlassInfo>
        </ul>
      </GuideSection>

      <GuideSection id="more" title="More guides">
        <ul className="grid gap-3 sm:grid-cols-2">
          <li>
            <GlassLink href="/hat-passing-marks" title="HAT passing marks" body="The minimum score and how long it stays valid." hover={hover} />
          </li>
          <li>
            <GlassLink href="/hat-vs-gat" title="HAT vs GAT" body="How the HEC and NTS tests compare." hover={hover} />
          </li>
        </ul>
      </GuideSection>
    </GuidePage>
  );
}
