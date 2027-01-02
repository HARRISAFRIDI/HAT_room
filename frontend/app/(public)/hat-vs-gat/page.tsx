import type { Metadata } from "next";
import Link from "next/link";

import { GuidePage, GuideSection, type Faq } from "../guide";
import { OfficialNote } from "../official-note";

export const dynamic = "force-static";

const TITLE = "HAT vs GAT: Which Test Do You Need for MS, MPhil and PhD?";
const DESCRIPTION =
  "The difference between the HEC HAT and the NTS GAT General test: who runs them, the paper pattern, validity, and which one universities accept as HEC moves MS, MPhil and PhD admissions to HAT.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | HATroom` },
  description: DESCRIPTION,
  alternates: { canonical: "/hat-vs-gat" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/hat-vs-gat" },
};

const ROWS: [string, string, string][] = [
  ["Run by", "HEC, through its Education Testing Council (ETC)", "NTS (National Testing Service)"],
  ["Used for", "MS, MPhil and PhD admissions and HEC scholarships", "MS and MPhil admissions at universities that accept it"],
  ["Paper", "100 MCQs in 120 minutes", "100 MCQs"],
  ["Sections", "Verbal, Analytical and Quantitative", "Verbal, Analytical and Quantitative"],
  ["Weightage", "Depends on your HAT category (HAT-I to HAT-IV)", "Depends on the GAT General category"],
  ["Validity", "2 years", "2 years"],
  ["Where it is going", "HEC plans one national test for postgraduate admission", "Being phased out for HEC-recognised admissions"],
];

const FAQS: Faq[] = [
  {
    q: "Is HAT replacing GAT?",
    a: "HEC has announced that postgraduate admissions will be based on HEC's own national tests (HAT General or HEC subject tests) instead of other tests such as NTS GAT. The date when this becomes mandatory was deferred in 2026, reportedly to Fall 2027, so check the latest HEC notice.",
  },
  {
    q: "Can I still use my GAT score for MS admission?",
    a: "Until HEC's rule takes effect, many universities still accept a valid GAT General score. Check the admission notice of each university and HEC's latest public notice.",
  },
  {
    q: "Are HAT and GAT similar?",
    a: "Yes. Both have 100 MCQs in Verbal, Analytical and Quantitative reasoning, so preparing for one also prepares you for the other.",
  },
  {
    q: "Which test should I take?",
    a: "If you want HEC scholarships or plan to apply after HEC's new rule starts, take HAT. If a university you want still asks for GAT and your admission is soon, GAT may be enough; many students take HAT to be safe.",
  },
];

export default function HatVsGatPage() {
  return (
    <GuidePage
      path="/hat-vs-gat"
      eyebrow="HAT vs GAT"
      crumbs={[{ href: "/hat-test", label: "HAT test" }]}
      title="HAT vs GAT: which test do you need?"
      intro="HAT is HEC's own aptitude test for MS, MPhil and PhD. GAT General is the older NTS test. Here is how they compare and which one to take."
      points={["Both: 100 MCQs", "Both: Verbal, Analytical, Quantitative", "Both valid for 2 years", "HEC is moving to HAT"]}
      faqs={FAQS}
      other={{ href: "/hat-test", label: "HAT test guide" }}
    >
      <OfficialNote />

      <GuideSection id="compare" title="HAT and GAT side by side">
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  &nbsp;
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  HAT (HEC)
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  GAT General (NTS)
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([k, hat, gat]) => (
                <tr key={k} className="border-t border-slate-100">
                  <th scope="row" className="px-4 py-3 font-bold text-[#0b1a3a]">
                    {k}
                  </th>
                  <td className="px-4 py-3">{hat}</td>
                  <td className="px-4 py-3">{gat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GuideSection>

      <GuideSection id="change" title="Is HAT replacing GAT?">
        <p>
          HEC has said that admission to MS, MPhil and PhD programmes should rest on HEC&apos;s own national tests, the{" "}
          <b>HAT General</b> or HEC subject tests, taken through the ETC portal, instead of separate tests by each
          university or other testing services. In 2026 HEC first made this mandatory and then <b>deferred</b> it, reportedly
          to <b>Fall 2027</b>. Until then many universities still accept GAT.
        </p>
      </GuideSection>

      <GuideSection id="choose" title="Which one should you take?">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <b>Take HAT</b> if you want HEC scholarships, or if you will apply once HEC&apos;s new rule starts.
          </li>
          <li>
            <b>GAT may be enough</b> if a university you want still asks for it and your admission is soon.
          </li>
          <li>
            The two papers are alike, so your practice counts for both. Start with{" "}
            <Link href="/hat-test" className="font-semibold text-blue-700 underline">
              the HAT categories
            </Link>{" "}
            and full mock tests on HATroom.
          </li>
        </ul>
      </GuideSection>
    </GuidePage>
  );
}
