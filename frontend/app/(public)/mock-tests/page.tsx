import Link from "next/link";

import { CATEGORY_GUIDES } from "@/lib/category-guides";

import { categoryPath } from "../category-links";
import { GuidePage, GuideSection, type Faq } from "../guide";
import { FeatureLinks, featureMetadata } from "../feature-parts";

export const dynamic = "force-static";

const PATH = "/mock-tests";

export const metadata = featureMetadata(
  PATH,
  "HAT and USAT Mock Tests Online with Timer",
  "Sit full HAT mock tests (100 MCQs, 120 minutes) and USAT mock tests (75 MCQs, 100 minutes, 2 essays) with the official weightage. Includes a time plan by category.",
);

const FAQS: Faq[] = [
  {
    q: "How long is a HAT mock test?",
    a: "100 MCQs in 120 minutes, split between Verbal, Analytical and Quantitative Reasoning according to your category.",
  },
  {
    q: "How long is a USAT mock test?",
    a: "75 MCQs in 100 minutes, followed by two essays in 40 minutes.",
  },
  {
    q: "What if my internet drops during a mock?",
    a: "Your answers are saved as you go, so you can open the test again and continue. The timer keeps running, as it would in the real test.",
  },
  {
    q: "How often should I sit a full mock?",
    a: "Once a week is enough for most students. Spend the days between on the topics the mock showed were weak.",
  },
];

/** Minutes for a section if every MCQ gets the same time. */
const minutes = (exam: "HAT" | "USAT", mcqs: number) => Math.round(mcqs * (exam === "HAT" ? 120 / 100 : 100 / 75));

function TimePlan({ exam }: { exam: "HAT" | "USAT" }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">
              {exam} category
            </th>
            <th scope="col" className="px-4 py-3 font-semibold">
              Minutes for each section
            </th>
          </tr>
        </thead>
        <tbody>
          {CATEGORY_GUIDES.filter((g) => g.exam === exam).map((g) => (
            <tr key={g.slug} className="border-t border-slate-100">
              <th scope="row" className="whitespace-nowrap px-4 py-3 font-bold">
                <Link href={categoryPath(g)} className="text-blue-700 underline-offset-2 hover:underline">
                  {g.code}
                </Link>
              </th>
              <td className="tabular px-4 py-3">
                {g.sections.map((s) => `${s.name.replace(/ Reasoning.*/, "")} ${minutes(exam, s.mcqs)}`).join(" · ")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function MockTestsPage() {
  return (
    <GuidePage
      path={PATH}
      eyebrow="Mock tests"
      title="Full HAT and USAT mock tests, timed like the real day"
      intro="A mock has the same number of questions, section split and time limit as your test. Sit one to find out whether you can finish, and which section to work on next."
      points={["HAT: 100 MCQs in 120 minutes", "USAT: 75 MCQs in 100 minutes, then 2 essays", "Official weightage for your category", "Score and weak areas after you submit"]}
      faqs={FAQS}
      other={{ href: "/login?next=/mocks", label: "Log in to your mocks" }}
    >
      <GuideSection id="time" title="How much time does each section get?">
        <p>
          HAT gives you 72 seconds for each MCQ and USAT gives you 80. These tables turn that into minutes for each section,
          rounded to the nearest minute. Aim to be a little faster, so you have time to return to flagged questions.
        </p>
        <TimePlan exam="HAT" />
        <TimePlan exam="USAT" />
        <p>USAT students also write two essays in 40 minutes after the MCQs: about 20 minutes each, including planning.</p>
      </GuideSection>

      <GuideSection id="after" title="What you see after a mock">
        <ul className="list-disc space-y-2 pl-5">
          <li>Your total score, and your score in each section and subject.</li>
          <li>The correct answer and a worked solution for every MCQ.</li>
          <li>The questions you got wrong, skipped or flagged, saved in your Mistake Notebook.</li>
        </ul>
      </GuideSection>

      <GuideSection id="tips" title="Getting a useful score">
        <ul className="list-disc space-y-2 pl-5">
          <li>Sit it at the time of day your real test is likely to be, without breaks.</li>
          <li>If a question is not moving after a minute, flag it and go on. Every MCQ in the section needs its share of time.</li>
          <li>Compare section scores between mocks. A total can stay the same while one section improves and another slips.</li>
        </ul>
      </GuideSection>

      <FeatureLinks path={PATH} what="mock tests" />
    </GuidePage>
  );
}
