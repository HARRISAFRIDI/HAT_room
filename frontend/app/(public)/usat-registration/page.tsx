import type { Metadata } from "next";
import Link from "next/link";

import { GuidePage, GuideSection, type Faq } from "../guide";
import { OfficialNote } from "../official-note";

export const dynamic = "force-static";

const TITLE = "USAT Registration: How to Apply, Fee Payment and Roll Number Slip";
const DESCRIPTION =
  "Step-by-step guide to HEC USAT registration on the ETC portal: creating your account, choosing the right category, paying the fee through 1Link/1Bill and downloading your roll number slip.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | HATroom` },
  description: DESCRIPTION,
  alternates: { canonical: "/usat-registration" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/usat-registration" },
};

const STEPS = [
  { t: "Open the ETC portal", d: "Go to etc.hec.gov.pk and create an account with your CNIC or B-Form, email and mobile number." },
  { t: "Choose the USAT test", d: "Select USAT when registration for a session is open. Each session has its own dates." },
  {
    t: "Pick your category carefully",
    d: "Choose USAT-E, M, CS, GS, COM or A by your intermediate group. The category usually cannot be changed after you submit.",
  },
  { t: "Fill in and submit the form", d: "Enter your details and education, upload a photo if asked, and press Submit. Only submitted forms count." },
  {
    t: "Pay the fee",
    d: "The portal gives you a consumer number. Pay through 1Link / 1Bill in your banking app, a bank or a mobile wallet, then press Verify Online Payment on your dashboard.",
  },
  { t: "Download your roll number slip", d: "The slip is usually available about a week before the test, on the portal and by email." },
];

const FAQS: Faq[] = [
  {
    q: "Where do I register for USAT?",
    a: "On the Education Testing Council (ETC) portal of HEC, etc.hec.gov.pk. Registration opens for each session separately.",
  },
  {
    q: "How do I pay the USAT fee?",
    a: "After you submit the form, the portal gives you a consumer number. Pay it through 1Link / 1Bill in a banking app, at a bank or with a mobile wallet, then verify the payment on your ETC dashboard. The fee is non-refundable.",
  },
  {
    q: "When is the next USAT test?",
    a: "HEC holds USAT several times a year and announces each session with its own registration deadline and test date. Check etc.hec.gov.pk and hec.gov.pk for the current schedule.",
  },
  {
    q: "Can I change my USAT category after registering?",
    a: "Usually not, so choose the category that matches your intermediate group and the programme you want before you submit.",
  },
  {
    q: "What if my payment does not show on the portal?",
    a: "Wait a little and press Verify Online Payment again. If it still fails, report it on HEC's online help portal well before the registration deadline.",
  },
];

export default function UsatRegistrationPage() {
  return (
    <GuidePage
      path="/usat-registration"
      eyebrow="USAT registration"
      crumbs={[{ href: "/usat-test", label: "USAT test" }]}
      title="USAT registration: how to apply, pay and get your roll number slip"
      intro="You register for the HEC USAT on the ETC portal. Follow these steps, choose the right category, and start preparing while you wait for your roll number slip."
      points={["Apply on etc.hec.gov.pk", "Pay by 1Link / 1Bill", "Category cannot usually change", "Slip about a week before"]}
      faqs={FAQS}
      other={{ href: "/usat-test", label: "USAT test guide" }}
    >
      <OfficialNote />

      <GuideSection id="steps" title="How to register for USAT, step by step">
        <ol className="space-y-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="flex gap-3">
              <span className="tabular grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#0b1a3a] text-sm font-bold text-white">
                {i + 1}
              </span>
              <span>
                <b className="text-[#0b1a3a]">{s.t}.</b> {s.d}
              </span>
            </li>
          ))}
        </ol>
      </GuideSection>

      <GuideSection id="category" title="Which category should you choose?">
        <p>
          Pick the category of your intermediate group: <b>USAT-E</b> pre-engineering, <b>USAT-M</b> pre-medical,{" "}
          <b>USAT-CS</b> computer science, <b>USAT-GS</b> general science, <b>USAT-COM</b> commerce and <b>USAT-A</b> arts
          and humanities. See{" "}
          <Link href="/usat-test" className="font-semibold text-blue-700 underline">
            each category&apos;s subjects and MCQs
          </Link>{" "}
          before you decide.
        </p>
      </GuideSection>

      <GuideSection id="prepare" title="Prepare while you wait">
        <p>
          The test is 75 MCQs in 100 minutes, then 2 essays in 40 minutes. Use the weeks before your test to solve USAT
          past papers, practise each subject and sit full mock tests with the real timer on HATroom.
        </p>
      </GuideSection>
    </GuidePage>
  );
}
