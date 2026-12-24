import { guidesFor } from "@/lib/category-guides";

import { GuidePage, GuideSection, type Faq } from "../../guide";
import { FeatureLinks, featureMetadata, SampleQuestions, type Sample } from "../../feature-parts";

export const dynamic = "force-static";

const PATH = "/practice";

export const metadata = featureMetadata(
  PATH,
  "HAT and USAT Practice MCQs by Subject",
  "Practise HAT and USAT MCQs one section or subject at a time: Verbal, Analytical, Quantitative, Physics, Biology and more. Choose the difficulty and see solutions.",
);

const SAMPLES: Sample[] = [
  {
    section: "Quantitative Reasoning: ratios",
    question: "A class of 40 students has boys and girls in the ratio 3 : 5. How many more girls than boys are there?",
    options: ["5", "10", "15", "25"],
    answer: 1,
    solution: "There are 3 + 5 = 8 parts, so one part is 40 ÷ 8 = 5 students. The difference is 2 parts, which is 10.",
  },
  {
    section: "Verbal Reasoning: antonyms",
    question: "Choose the word most nearly opposite in meaning to SCARCE.",
    options: ["Rare", "Costly", "Plentiful", "Hidden"],
    answer: 2,
    solution: "Scarce means in short supply, so its opposite is plentiful. Rare is a synonym, a common trap in antonym questions.",
  },
  {
    section: "USAT Physics: kinematics",
    question: "A car starts from rest and accelerates at 2 m/s² for 5 seconds. How far does it travel?",
    options: ["10 m", "20 m", "25 m", "50 m"],
    answer: 2,
    solution: "s = ut + ½at² = 0 + ½ × 2 × 5² = 25 m.",
  },
];

const FAQS: Faq[] = [
  {
    q: "Can I practise only one subject?",
    a: "Yes. Choose one section, such as Analytical Reasoning, or one USAT subject, such as Physics or Accounting. You only see the subjects in your category.",
  },
  {
    q: "Is practice timed?",
    a: "You choose. Leave the timer off while you learn a topic and switch it on when you want to build speed.",
  },
  {
    q: "Is practice free?",
    a: "You can start with a free account. The free plan includes one practice session for your test category; the optional Premium plan removes the limit.",
  },
  {
    q: "What happens to the questions I get wrong?",
    a: "They are saved in your Mistake Notebook with the solution, and stay there until you answer them correctly.",
  },
];

/** Every subject in the USAT categories, with the categories that test it. */
function usatSubjects() {
  const map = new Map<string, { topics: string[]; codes: string[] }>();
  for (const g of guidesFor("USAT")) {
    for (const s of g.sections.slice(2)) {
      const row = map.get(s.name) ?? { topics: s.topics, codes: [] };
      row.codes.push(g.code);
      map.set(s.name, row);
    }
  }
  return [...map];
}

export default function PracticeGuide() {
  const sections = guidesFor("HAT")[0].sections;
  return (
    <GuidePage
      path={PATH}
      eyebrow="Practice"
      title="Practise HAT and USAT MCQs by section and subject"
      intro="Pick the one topic area that is costing you marks and work on it. Choose easy, medium or hard questions and read the solution when you get one wrong."
      points={["One section or subject at a time", "Easy, medium and hard questions", "Timer on or off", "Mistakes saved for revision"]}
      faqs={FAQS}
      other={{ href: "/login?next=/practice", label: "Log in to practise" }}
    >
      <GuideSection id="sections" title="Reasoning sections you can practise">
        <div className="grid gap-4 sm:grid-cols-3">
          {sections.map((s) => (
            <div key={s.name} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-[#0b1a3a]">{s.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.topics.join(", ")}.</p>
            </div>
          ))}
        </div>
        <p>HAT has all three sections. USAT has Verbal and Quantitative, plus the subjects below.</p>
      </GuideSection>

      <GuideSection id="subjects" title="USAT subjects you can practise">
        <div className="grid gap-4 sm:grid-cols-2">
          {usatSubjects().map(([name, s]) => (
            <div key={name} className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-[#0b1a3a]">{name}</h3>
              <p className="text-sm font-semibold text-slate-500">In {s.codes.join(", ")}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.topics.join(", ")}.</p>
            </div>
          ))}
        </div>
      </GuideSection>

      <GuideSection id="samples" title="Try three practice questions">
        <SampleQuestions items={SAMPLES} />
      </GuideSection>

      <GuideSection id="routine" title="A simple practice routine">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Start with the section that has the most MCQs in your category.</li>
          <li>Do a short set without the timer and read every solution, including the ones you got right by guessing.</li>
          <li>Repeat the topic a day or two later with the timer on.</li>
          <li>Once most answers are right, move up a difficulty level or change subject.</li>
        </ol>
      </GuideSection>

      <FeatureLinks path={PATH} what="practice" />
    </GuidePage>
  );
}
