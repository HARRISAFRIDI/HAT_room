import type { Metadata } from "next";
import Link from "next/link";

import { GuidePage, GuideSection, type Faq } from "../guide";
import { OfficialNote } from "../official-note";

export const dynamic = "force-static";

const TITLE = "HAT Passing Marks: Minimum Score, Validity and How to Score Higher";
const DESCRIPTION =
  "What score you need in the HEC HAT test for MS, MPhil and PhD admissions and scholarships, how long a HAT result is valid, and how to raise your score with past papers and mock tests.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | HATroom` },
  description: DESCRIPTION,
  alternates: { canonical: "/hat-passing-marks" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/hat-passing-marks" },
};

const FAQS: Faq[] = [
  {
    q: "What are the passing marks for the HAT test?",
    a: "HAT is marked out of 100. HEC has used 50 as the minimum qualifying score for admissions, and some scholarship sessions have asked for 60. The score you need is set in the notice for your session and by the university or scholarship you apply to.",
  },
  {
    q: "How long is a HAT result valid?",
    a: "A HAT score is valid for two years from the test date.",
  },
  {
    q: "Is there a different passing score for scholarships?",
    a: "It can be higher. Some HEC scholarship sessions have set 60 out of 100 as the qualifying score, and many universities rank applicants by score, so aim well above the minimum.",
  },
  {
    q: "How can I increase my HAT score?",
    a: "Practise the largest section of your category first, solve HAT past papers, and sit a full 120-minute mock test every week. Review every wrong answer with its worked solution.",
  },
];

export default function HatPassingMarksPage() {
  return (
    <GuidePage
      path="/hat-passing-marks"
      eyebrow="HAT passing marks"
      crumbs={[{ href: "/hat-test", label: "HAT test" }]}
      title="HAT passing marks: the score you need and how to beat it"
      intro="The HAT test is marked out of 100. Here is the minimum score HEC has used, how long your result counts, and how to aim higher than the minimum."
      points={["Marked out of 100", "Minimum commonly 50, sometimes 60", "Result valid for 2 years", "Higher score, better merit"]}
      faqs={FAQS}
      other={{ href: "/hat-test", label: "HAT test guide" }}
    >
      <OfficialNote />

      <GuideSection id="minimum" title="Minimum passing score in HAT">
        <p>
          The HAT paper has <b>100 MCQs</b>, so your score is out of <b>100</b>. HEC has used <b>50</b> as the minimum
          qualifying score for MS, MPhil and PhD admissions. For some scholarship sessions the qualifying score has been{" "}
          <b>60 out of 100</b>.
        </p>
        <p>
          The minimum only makes you eligible. Universities and scholarship programmes usually rank applicants by their HAT
          score together with their degree marks, so a higher score gives you a better place on the merit list.
        </p>
      </GuideSection>

      <GuideSection id="validity" title="How long is a HAT score valid?">
        <p>
          A HAT result is valid for <b>two years</b> from the test date. If you sit HAT again to improve, the newer score is
          the one you can use while it is valid.
        </p>
      </GuideSection>

      <GuideSection id="target" title="What score should you aim for?">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <b>Aim for 65 or more</b> in your mock tests before the real test. Exam nerves usually cost a few marks.
          </li>
          <li>
            <b>Know your weightage.</b> Each category has a different split between Verbal, Analytical and Quantitative. See{" "}
            <Link href="/hat-test" className="font-semibold text-blue-700 underline">
              the HAT categories
            </Link>{" "}
            and give the largest section the most time.
          </li>
          <li>
            <b>Practise under time.</b> 100 MCQs in 120 minutes is just over a minute per question.
          </li>
          <li>
            <b>Learn from mistakes.</b> Read the worked solution for each wrong answer and revise them in your Mistake
            Notebook.
          </li>
        </ul>
      </GuideSection>
    </GuidePage>
  );
}
