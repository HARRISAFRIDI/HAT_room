import { GuidePage, GuideSection, type Faq } from "../../guide";
import { FeatureLinks, featureMetadata } from "../../feature-parts";

export const dynamic = "force-static";

const PATH = "/learn";

export const metadata = featureMetadata(
  PATH,
  "HAT and USAT Lessons: Tips, Tricks and Examples",
  "Short HAT and USAT lessons with rules, shortcuts and worked examples. Read three free previews: percentages, sentence completion and argument questions.",
);

const PREVIEWS = [
  {
    title: "Percentages: swap the numbers",
    section: "Quantitative Reasoning",
    rule: "a% of b is always equal to b% of a. When one way looks hard, turn it around.",
    example: "18% of 50 looks slow. 50% of 18 is 9, and that is the same answer.",
    mistake: "Adding two percentage changes. A 10% rise followed by another 10% rise is 21%, not 20%, because the second rise is on a bigger number.",
  },
  {
    title: "Sentence completion: find the signal word",
    section: "Verbal Reasoning",
    rule: "Words like although, but and however mean the blank goes against the rest of the sentence. Words like because, so and therefore mean it agrees.",
    example: "“Although the lecture was long, the students remained ____.” Although signals a contrast with a long lecture, so attentive fits and bored does not.",
    mistake: "Reading the options first. Decide what kind of word you need, then look for it.",
  },
  {
    title: "Arguments: test the assumption",
    section: "Analytical Reasoning",
    rule: "An assumption is something the argument needs but does not say. Make an option false: if the argument falls apart, that option is the assumption.",
    example: "“Sales rose after the advert, so the advert worked.” This assumes nothing else caused the rise. If a price cut caused it, the argument fails.",
    mistake: "Picking an option because it is true in real life. It must be needed by this argument.",
  },
];

const FAQS: Faq[] = [
  {
    q: "What is in a HATroom lesson?",
    a: "Each lesson covers one topic with the main rules, shortcut tricks, common mistakes and worked examples. You can mark it as learned and then practise MCQs on it.",
  },
  {
    q: "Are the lessons free?",
    a: "The first two lessons of each subject are free with an account. The optional Premium plan opens the rest.",
  },
  {
    q: "Which lessons will I see?",
    a: "The ones for your test. Choose HAT or USAT and your category when you sign up, and Learn shows the subjects in your paper.",
  },
  {
    q: "Are lessons enough to pass?",
    a: "No. A lesson shows you the method, but speed comes from practice. Follow each lesson with MCQs and sit a full mock test regularly.",
  },
];

export default function LearnGuide() {
  return (
    <GuidePage
      path={PATH}
      eyebrow="Learn"
      title="Short lessons for HAT and USAT"
      intro="Learn the rule, see it worked out, and pick up the shortcut that saves time in the test. Then practise it straight away."
      points={["One topic per lesson", "Rules, tricks and common mistakes", "Worked examples", "Track what you have learned"]}
      faqs={FAQS}
      other={{ href: "/login?next=/learn", label: "Log in to your lessons" }}
    >
      <GuideSection id="previews" title="Three things to learn right now">
        <div className="space-y-4">
          {PREVIEWS.map((p) => (
            <article key={p.title} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <p className="text-sm font-semibold text-teal-800">{p.section}</p>
              <h3 className="mt-1 text-lg font-bold text-[#0b1a3a]">{p.title}</h3>
              <p className="mt-3">{p.rule}</p>
              <p className="mt-3 rounded-xl bg-teal-50 px-4 py-3 text-teal-950">
                <b>Example:</b> {p.example}
              </p>
              <p className="mt-3">
                <b>Common mistake:</b> {p.mistake}
              </p>
            </article>
          ))}
        </div>
      </GuideSection>

      <GuideSection id="order" title="What to study first">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <b>HAT:</b> begin with your largest section. That is Quantitative in HAT-I, Analytical in HAT-II, and Verbal in
            HAT-III, HAT-IV and HAT-General.
          </li>
          <li>
            <b>USAT:</b> Quantitative has 25 of the 75 MCQs in every category and Verbal has 20, so cover those before you
            revise your FSc, ICS, ICom or FA subjects.
          </li>
          <li>
            <b>Vocabulary:</b> learn a few words every day from the start. It cannot be crammed in the last week.
          </li>
        </ul>
      </GuideSection>

      <FeatureLinks path={PATH} what="syllabus" />
    </GuidePage>
  );
}
