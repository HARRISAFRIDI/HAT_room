import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export interface Faq {
  q: string;
  a: string;
}

/** Structured data so Google can show the FAQ and the page's place in the site. */
interface Crumb {
  href: string;
  label: string;
}

function JsonLd({ path, title, faqs, crumbs }: { path: string; title: string; faqs: Faq[]; crumbs: Crumb[] }) {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
        ...crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 2, name: c.label, item: `${SITE_URL}${c.href}` })),
        { "@type": "ListItem", position: crumbs.length + 2, name: title, item: `${SITE_URL}${path}` },
      ],
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

/** Shared layout for the public HAT and USAT guide pages. */
export function GuidePage({
  path,
  eyebrow,
  title,
  intro,
  points,
  faqs,
  other,
  crumbs = [],
  children,
}: {
  path: string;
  eyebrow: string;
  title: string;
  intro: string;
  points: string[];
  faqs: Faq[];
  other: { href: string; label: string };
  /** Pages between the home page and this one, for the breadcrumb. */
  crumbs?: Crumb[];
  children: ReactNode;
}) {
  return (
    <>
      <JsonLd path={path} title={title} faqs={faqs} crumbs={crumbs} />
      <section className="bg-[#0b1a3a] text-white">
        <div className="container-page py-14 sm:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-blue-100/80">
            <Link href="/" className="hover:text-white">
              HATroom
            </Link>{" "}
            /{" "}
            {crumbs.map((c) => (
              <span key={c.href}>
                <Link href={c.href} className="hover:text-white">
                  {c.label}
                </Link>{" "}
                /{" "}
              </span>
            ))}
            <span className="text-white">{eyebrow}</span>
          </nav>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-blue-50/90">{intro}</p>
          <ul className="mt-6 grid max-w-2xl gap-2 sm:grid-cols-2">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-2 text-blue-50">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden /> {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/register" size="lg" variant="gold">
              Start preparing free
            </LinkButton>
            <Link
              href={other.href}
              className="inline-flex h-12 items-center rounded-lg border border-white/30 bg-white/10 px-6 font-semibold text-white transition-colors hover:bg-white/20"
            >
              {other.label}
            </Link>
          </div>
        </div>
      </section>

      <div className="container-page max-w-4xl space-y-12 py-14">
        {children}

        <section aria-labelledby="faq">
          <h2 id="faq" className="text-2xl font-extrabold text-[#0b1a3a] sm:text-3xl">
            Questions students ask
          </h2>
          <div className="mt-5 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {faqs.map((f) => (
              <details key={f.q} className="group px-5 py-4">
                <summary className="cursor-pointer list-none font-bold text-[#0b1a3a] marker:hidden">
                  {f.q}
                </summary>
                <p className="mt-2 leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-linear-to-br from-amber-300 to-amber-500 px-6 py-8 text-[#0b1a3a] sm:px-10">
          <h2 className="text-2xl font-extrabold">Sit your first mock today</h2>
          <p className="mt-2 max-w-xl font-medium">
            Create a free account, choose your test and category, and start with a past paper or a full mock test.
          </p>
          <Link
            href="/register"
            className="mt-5 inline-flex h-12 items-center rounded-lg bg-[#0b1a3a] px-6 font-semibold text-white transition-colors hover:bg-forest-900"
          >
            Create free account
          </Link>
        </section>
      </div>
    </>
  );
}

/** A plain section with a heading, used for the guide's body text. */
export function GuideSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-2xl font-extrabold text-[#0b1a3a] sm:text-3xl">
        {title}
      </h2>
      <div className="mt-4 space-y-4 leading-relaxed text-slate-700">{children}</div>
    </section>
  );
}
