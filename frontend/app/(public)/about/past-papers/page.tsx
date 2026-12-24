import { GuidePage, GuideSection, type Faq } from "../../guide";
import { FeatureLinks, featureMetadata, SampleQuestions, type Sample } from "../../feature-parts";

export const dynamic = "force-static";

const PATH = "/past-papers";

export const metadata = featureMetadata(
  PATH,
  "HAT and USAT Past Papers with Solutions",
  "Solve HAT and USAT past papers online under real test timing, then see your score by section and a worked solution for every MCQ. Try sample questions first.",
);

const SAMPLES: Sample[] = [
  {
    section: "Verbal Reasoning: analogy",
    question: "Author is to novel as composer is to:",
    options: ["Orchestra", "Symphony", "Piano", "Concert hall"],
    answer: 1,
    solution: "An author creates a novel and a composer creates a symphony. The others are linked to music, but the composer does not create them.",
  },
  {
    section: "Quantitative Reasoning: percentages",
    question: "A price is increased by 20% and then reduced by 20%. What is the overall change?",
    options: ["No change", "4% increase", "4% decrease", "2% decrease"],
    answer: 2,
    solution: "Start with 100. After the increase it is 120. 20% of 120 is 24, so it falls to 96, which is 4% less than 100.",
  },
  {
    section: "Analytical Reasoning: seating",
    question:
      "Ali, Bilal, Kareem, Danish and Ehsan sit in a row of five seats. Ali is in the middle, Bilal is immediately to his left and Ehsan is at the far right. Kareem is not next to Bilal. Who is at the far left?",
    options: ["Ali", "Bilal", "Kareem", "Danish"],
    answer: 3,
    solution: "Ali is in seat 3, Bilal in seat 2 and Ehsan in seat 5. Seats 1 and 4 are left. Seat 1 is next to Bilal, so Kareem takes seat 4 and Danish seat 1.",
  },
];

const FAQS: Faq[] = [
  {
    q: "Are the past papers free?",
    a: "You can start with a free account. The free plan includes one past paper for your test category; the optional Premium plan opens all of them.",
  },
  {
    q: "Do the past papers have solutions?",
    a: "Yes. When you submit a paper you see the correct answer and a worked solution for every MCQ, and your score for each section.",
  },
  {
    q: "Will the same questions come in my test?",
    a: "Do not count on it. Use past papers to learn the style, difficulty and speed of the test, then practise the topics you got wrong.",
  },
  {
    q: "Should I solve past papers or mock tests first?",
    a: "Solve one past paper early to see where you stand. Then practise your weak topics and use full mock tests to build speed.",
  },
];

export default function PastPapersGuide() {
  return (
    <GuidePage
      path={PATH}
      eyebrow="Past papers"
      title="HAT and USAT past papers with solutions"
      intro="Solve papers from earlier tests on your phone or computer, with the timer running. Afterwards you see your score by section and how to solve each question."
      points={["Papers sorted by category", "Timed like the real test", "Worked solution for every MCQ", "Your best score is saved"]}
      faqs={FAQS}
      other={{ href: "/login?next=/past-papers", label: "Log in to your papers" }}
    >
      <GuideSection id="how" title="How to use a past paper well">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <b>Sit it in one go.</b> Put your phone on silent and keep the timer on, so the score tells you something real.
          </li>
          <li>
            <b>Do the quick questions first.</b> Flag anything that takes longer than two minutes and come back to it.
          </li>
          <li>
            <b>Sort your mistakes.</b> Did you not know the topic, misread the question, or run out of time? Each one needs a
            different fix.
          </li>
          <li>
            <b>Practise the weak topics</b> for a few days before you sit the next paper.
          </li>
        </ol>
      </GuideSection>

      <GuideSection id="samples" title="Try three sample questions">
        <p>We wrote these to show the kind of question each HAT section asks. They are not taken from an official paper.</p>
        <SampleQuestions items={SAMPLES} />
      </GuideSection>

      <FeatureLinks path={PATH} what="past papers" />
    </GuidePage>
  );
}
