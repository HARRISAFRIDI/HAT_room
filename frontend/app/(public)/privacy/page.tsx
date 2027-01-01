import type { Metadata } from "next";
import { AnalyticsChoices } from "@/components/analytics";

import { LegalPage, contactLine } from "../legal";

export const metadata: Metadata = { title: "Privacy policy", description: "How HATroom handles the information of students who prepare for HAT and USAT on the site, and how to contact us about it.", alternates: { canonical: "/privacy" } };
export const dynamic = "force-static";

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="2 January 2027">
      <p>
        HATroom is a free preparation platform for the HAT and USAT tests in Pakistan. This page explains what
        information we keep about you, why, and what you can ask us to do with it.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <b>Account details:</b> your name and email address. If you add them, your phone number and city.
        </li>
        <li>
          <b>If you continue with Google:</b> your name, email address and Google account ID, shared by Google with
          your permission. We do not receive your Google password, contacts, files or anything else.
        </li>
        <li>
          <b>Your preparation:</b> the test and category you choose, your answers, scores, study plans, flashcard
          progress and the questions you mark for review.
        </li>
        <li>
          <b>Technical data:</b> your IP address, kept briefly to stop repeated failed logins and abuse.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To sign you in and keep your progress, results and study plan.</li>
        <li>To show your dashboard, weak areas and recommendations.</li>
        <li>
          To show the top three scorers on our home page: first or last name, test category and score. If you do
          not want to appear there, email us and we will leave you out.
        </li>
        <li>To keep the service secure and working.</li>
      </ul>
      <p>We do not sell your information, show you advertising based on it, or share it with other companies for marketing.</p>

      <h2>Cookies</h2>
      <p>
        We use essential cookies to keep you signed in and complete Google sign-in. We remember your analytics
        choice in this browser. You can use HATroom with analytics turned off.
      </p>
      <h2 id="analytics">Optional analytics</h2>
      <p>
        Analytics is on by default for visitors and students. We exclude signed-in admin accounts.
        Google Analytics uses cookies to distinguish visits and processes page views,
        referring sites, device information and approximate location. This helps us understand which pages
        students use. We exclude admin and account pages, search parameters, student identifiers, answers
        and chat text from our page views. Advertising features are disabled.
      </p>
      <p>Change your choice here at any time. Turning analytics off stops future collection in this browser.</p>
      <AnalyticsChoices />

      <h2>Where it is stored</h2>
      <p>
        Your data is stored in our database hosted by Supabase, and the website runs on Vercel. Both act for us as
        service providers. Passwords are stored only as secure one-way hashes.
      </p>

      <h2>How long we keep it</h2>
      <p>We keep your account and progress while your account is open. When you delete your profile, your account, progress, forum posts and payment records are deleted straight away.</p>

      <h2>Your choices</h2>
      <ul>
        <li>You can update your name, phone and city on your Account page at any time.</li>
        <li>You can delete your profile and all its data yourself, at the bottom of your Account page.</li>
        <li>You can ask us for a copy of your data. {contactLine()}</li>
        <li>You can remove HATroom&apos;s access to your Google account at any time in your Google Account settings.</li>
      </ul>

      <h2>Children</h2>
      <p>HATroom is meant for students preparing for university admission tests. If you are under 18, use it with a parent&apos;s or guardian&apos;s knowledge.</p>

      <h2>Changes</h2>
      <p>If we change this policy, we will update the date at the top of this page.</p>
    </LegalPage>
  );
}
