import type { ReactNode } from "react";

import { SUPPORT_EMAIL } from "@/lib/site";

/** Contact sentence for the legal pages. */
export function contactLine() {
  return (
    <>
      Email us at{" "}
      <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold">
        {SUPPORT_EMAIL}
      </a>
      .
    </>
  );
}

/** Shared layout for the privacy policy and terms. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <section className="container-page py-12 sm:py-16">
      <article className="mx-auto max-w-3xl rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10">
        <h1 className="text-3xl font-extrabold text-[#0b1a3a] sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted">Last updated {updated}</p>
        <div className="mt-8 space-y-4 text-[15px] leading-relaxed text-ink-soft [&_a]:text-forest-900 [&_a]:underline [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#0b1a3a] [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-2">
          {children}
        </div>
      </article>
    </section>
  );
}
