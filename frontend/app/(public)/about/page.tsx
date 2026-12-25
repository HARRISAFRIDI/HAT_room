import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";

import { LinkButton } from "@/components/ui/button";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL, SUPPORT_PHONE } from "@/lib/site";
import { cn } from "@/lib/utils";

import { examPath } from "../category-links";
import { FEATURES } from "../feature-parts";
import { EXAM_TONE, GLASS, GLASS_CARD, GLASS_LINK, GlassCategories, GlassLink, PageBackdrop } from "../glass";

export const dynamic = "force-static";

const PATH = "/about";
const TITLE = "About HATroom | HAT & USAT Test Preparation";
const DESCRIPTION =
  "Learn about HATroom, an online platform helping Pakistani students prepare for HEC HAT and USAT examinations: why we started, how we check MCQs, and how to reach us.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH },
};

const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    mainEntity: {
      "@type": "EducationalOrganization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.png`,
      email: SUPPORT_EMAIL,
      telephone: SUPPORT_PHONE,
      areaServed: "PK",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}${PATH}` },
    ],
  },
];

const TESTS = [
  { exam: "HAT", body: "For admission to MS, MPhil and PhD programmes." },
  { exam: "USAT", body: "For admission to BS and other undergraduate programmes." },
] as const;

const PHONE_LABEL = SUPPORT_PHONE.replace(/^(\+92)(\d{3})(\d+)$/, "$1 $2 $3");

const h2 = "text-2xl font-extrabold text-white sm:text-3xl";

export default function AboutPage() {
  return (
    <div className="relative isolate overflow-hidden bg-[#0b1a3a] text-white">
      <PageBackdrop />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />

      <section>
        <div className="container-page py-14 sm:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-blue-100/80">
            <Link href="/" className="hover:text-white">
              HATroom
            </Link>{" "}
            / <span className="text-white">About</span>
          </nav>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-5xl">
            Helping students in Pakistan prepare for HAT and USAT
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-blue-50/90">
            HATroom is an online preparation platform for two HEC admission tests. You practise questions, sit timed mock
            tests, and learn from a worked solution when you get one wrong.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/register" size="lg" variant="gold">
              Start preparing free
            </LinkButton>
            <a
              href="#contact"
              className="inline-flex h-12 items-center rounded-lg border border-white/30 bg-white/10 px-6 font-semibold text-white transition-colors hover:bg-white/20"
            >
              Contact us
            </a>
          </div>
        </div>
      </section>

      <div className="container-page space-y-14 pb-16 pt-4 md:space-y-20 md:pb-24">
        <section aria-labelledby="why" className={cn(GLASS, "grid gap-5 p-6 sm:p-10 md:grid-cols-[1fr_1.6fr] md:gap-12")}>
          <h2 id="why" className={h2}>
            Why we started HATroom
          </h2>
          <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-blue-50/90">
            <p>
              Many students struggle to pass HAT and USAT because good practice material is hard to find or costs too much. We
              started HATroom to give them free resources to prepare with, in one organised place.
            </p>
            <p>
              You can begin with a free account. An optional Premium plan opens every past paper and lesson.
            </p>
            <p className="font-semibold text-amber-300">The HATroom team</p>
          </div>
        </section>

        <section aria-labelledby="checks">
          <h2 id="checks" className={h2}>
            How we check our questions
          </h2>
          <div className={cn(GLASS, "mt-6 grid overflow-hidden md:grid-cols-2")}>
            <div className="p-6 sm:p-8">
              <h3 className="text-xl font-bold text-cyan-300">USAT questions</h3>
              <p className="mt-2 leading-relaxed text-blue-50/90">
                Checked against Class 10 to 12 textbooks and well-known preparation books.
              </p>
            </div>
            <div className="border-t border-white/15 p-6 sm:p-8 md:border-l md:border-t-0">
              <h3 className="text-xl font-bold text-amber-300">HAT questions</h3>
              <p className="mt-2 leading-relaxed text-blue-50/90">
                Checked against several preparation books and online sources.
              </p>
            </div>
            <p className="border-t border-white/15 bg-white/10 px-6 py-4 leading-relaxed text-blue-50 sm:px-8 md:col-span-2">
              Found a mistake? <a href="#contact" className="font-semibold text-white underline underline-offset-4">Tell us</a> and we will
              correct it.
            </p>
          </div>
        </section>

        <section aria-labelledby="offer">
          <h2 id="offer" className={h2}>
            What you can do here
          </h2>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {FEATURES.map((f) => (
              <li key={f.href}>
                <GlassLink href={f.href} title={f.label} body={f.body} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="tests">
          <h2 id="tests" className={h2}>
            The tests we cover
          </h2>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {TESTS.map((t) => (
              <div key={t.exam} className={cn(GLASS, "p-5 sm:p-7")}>
                <h3 className={cn("text-2xl font-extrabold", EXAM_TONE[t.exam].accent)}>{t.exam}</h3>
                <p className="mt-1 text-blue-50/90">{t.body}</p>
                <GlassCategories exam={t.exam} className="mt-5" />
                <Link href={examPath(t.exam)} className={cn("mt-4 inline-flex min-h-11 items-center gap-1.5 font-bold hover:underline", EXAM_TONE[t.exam].accent)}>
                  Read the {t.exam} test guide <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-5 max-w-3xl leading-relaxed text-blue-50/90">
            HATroom is independent. We are not affiliated with or endorsed by HEC, and we do not register students for the
            tests. For official dates, results and registration, always use HEC&apos;s own website.
          </p>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24">
          <h2 id="contact-title" className={h2}>
            Contact us
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-blue-50/90">
            Ask about your account or a payment, report a wrong answer, or suggest what we should add next.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <ContactLink href={`https://wa.me/${SUPPORT_PHONE.slice(1)}`} icon={MessageCircle} label="WhatsApp" value={PHONE_LABEL} />
            <ContactLink href={`mailto:${SUPPORT_EMAIL}`} icon={Mail} label="Email" value={SUPPORT_EMAIL} />
            <ContactLink href={`tel:${SUPPORT_PHONE}`} icon={Phone} label="Call" value={PHONE_LABEL} />
          </div>
        </section>
      </div>
    </div>
  );
}

function ContactLink({ href, icon: Icon, label, value }: { href: string; icon: typeof Mail; label: string; value: string }) {
  return (
    <a
      href={href}
      className={cn("flex items-center gap-4 p-5", GLASS_CARD, GLASS_LINK, EXAM_TONE.HAT.hover)}
    >
      <Icon className="h-6 w-6 shrink-0 text-amber-300" aria-hidden />
      <span className="min-w-0">
        <span className="block text-sm text-blue-50/90">{label}</span>
        <span className="block break-words font-bold text-white">{value}</span>
      </span>
    </a>
  );
}
