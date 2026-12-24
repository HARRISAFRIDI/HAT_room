import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage, contactLine } from "../legal";

export const metadata: Metadata = { title: "Terms of service", description: "The terms for using HATroom, the HAT and USAT preparation website, including your account and the content on the site.", alternates: { canonical: "/terms" } };
export const dynamic = "force-static";

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service" updated="7 December 2026">
      <p>
        These terms apply when you use HATroom, a free preparation platform for the HAT and USAT tests. By creating an
        account you agree to them.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>Give your real name and an email address you use.</li>
        <li>Keep your password private. You are responsible for what happens in your account.</li>
        <li>One account per person. Do not share accounts.</li>
      </ul>

      <h2>Using HATroom</h2>
      <ul>
        <li>Use HATroom for your own test preparation.</li>
        <li>Do not copy, sell or republish our questions, solutions, lessons or past-paper material.</li>
        <li>Do not try to break, overload or get around the security of the website.</li>
      </ul>

      <h2>Practice material and results</h2>
      <p>
        Our questions, mock tests and scores are for practice. They follow the published HAT and USAT patterns, but
        they are not official papers, and your score here does not guarantee any result in the real test. HATroom is not
        connected with the Higher Education Commission or the test organisers.
      </p>

      <h2>Availability</h2>
      <p>We work to keep HATroom available, but we may change features, add or remove content, or pause the service for maintenance.</p>

      <h2>Ending your account</h2>
      <p>
        You can ask us to delete your account at any time. {contactLine()} We may suspend accounts that break these
        terms.
      </p>

      <h2>Privacy</h2>
      <p>
        How we handle your information is explained in our <Link href="/privacy">privacy policy</Link>.
      </p>

      <h2>Changes</h2>
      <p>If we change these terms, we will update the date at the top of this page.</p>
    </LegalPage>
  );
}
