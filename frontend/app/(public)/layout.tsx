import Link from "next/link";

import { Logo } from "@/components/shared/logo";
import { LinkButton } from "@/components/ui/button";
import { guidesFor } from "@/lib/category-guides";
import { SUPPORT_EMAIL } from "@/lib/site";

import { categoryPath, examPath } from "./category-links";
import { ContactLinks } from "./contact-links";
import { FEATURES } from "./feature-parts";
import { MobileMenu } from "./mobile-menu";

const NAV = [
  { href: "/hat-test", label: "HAT test" },
  { href: "/usat-test", label: "USAT test" },
  { href: "/#features", label: "Features" },
];

const FOOTER_LINKS = [
  {
    title: "Guides",
    links: [
      { href: "/hat-test", label: "HAT test guide" },
      { href: "/usat-test", label: "USAT test guide" },
      { href: "/hat-passing-marks", label: "HAT passing marks" },
      { href: "/usat-registration", label: "USAT registration" },
      { href: "/hat-vs-gat", label: "HAT vs GAT" },
    ],
  },
  {
    title: "Prepare",
    links: FEATURES,
  },
  {
    title: "HATroom",
    links: [
      { href: "/register", label: "Create free account" },
      { href: "/login", label: "Log in" },
      { href: "/about", label: "About us" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of service" },
    ],
  },
];

/** Links inside the phone menu: both test guides, all 11 categories and the feature pages. */
function MobileLinks() {
  const item = "flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-blue-50/90 hover:bg-white/10 hover:text-white";
  const heading = "px-3 text-sm font-bold text-amber-300";
  return (
    <div className="space-y-5">
      {(["HAT", "USAT"] as const).map((exam) => (
        <div key={exam}>
          <p className={heading}>{exam} preparation</p>
          <ul className="mt-1 grid grid-cols-2 gap-x-2">
            <li className="col-span-2">
              <Link href={examPath(exam)} className={item}>
                {exam} test guide
              </Link>
            </li>
            {guidesFor(exam).map((g) => (
              <li key={g.slug}>
                <Link href={categoryPath(g)} className={item}>
                  {g.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="border-t border-white/10 pt-5">
        <p className={heading}>Prepare</p>
        <ul className="mt-1 grid grid-cols-2 gap-x-2">
          {FEATURES.map((f) => (
            <li key={f.href}>
              <Link href={f.href} className={item}>
                {f.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/about" className={item}>
              About us
            </Link>
          </li>
        </ul>
      </div>
      <Link href="/login" className="flex h-12 items-center justify-center rounded-lg border border-white/30 font-semibold text-white hover:bg-white/10 sm:hidden">
        Log in
      </Link>
    </div>
  );
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="group/public flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b1a3a]/95 text-white backdrop-blur-md supports-[backdrop-filter]:bg-[#0b1a3a]/90">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Logo inverted />
          <nav className="hidden items-center gap-1 rounded-full bg-white/5 p-1 text-sm font-semibold ring-1 ring-inset ring-white/10 md:flex" aria-label="Page sections">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="inline-flex h-9 items-center rounded-full px-4 text-blue-50/85 transition-colors hover:bg-white/10 hover:text-white">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden h-11 items-center rounded-lg px-3 text-sm font-semibold text-blue-50/90 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex md:h-9">
              Log in
            </Link>
            <LinkButton href="/register" size="sm" variant="gold" className="h-11 px-4 md:h-9">
              Start free
            </LinkButton>
            <MobileMenu>
              <MobileLinks />
            </MobileMenu>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="relative overflow-hidden bg-[#0b1a3a] text-blue-50/80">
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_20%_0%,rgb(30_95_214/0.35),transparent_60%)]"
          aria-hidden
        />
        {/* Closing call to action */}
        <div className="container-page relative pt-14">
          <div className="flex flex-col gap-6 rounded-3xl bg-linear-to-br from-amber-300 to-amber-500 px-6 py-8 text-[#0b1a3a] sm:px-10 md:flex-row md:items-center md:justify-between">
            <div>
              <p lang="ur" dir="rtl" className="urdu text-left text-2xl sm:text-3xl">
                محنت کا پھل میٹھا ہوتا ہے
              </p>
              <p className="mt-3 font-semibold">Hard work pays off. Sit your first mock today, free.</p>
            </div>
            <Link
              href="/register"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-lg bg-[#0b1a3a] px-6 font-semibold text-white transition-colors hover:bg-forest-900"
            >
              Create free account
            </Link>
          </div>
        </div>

        <div className="container-page relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo inverted />
            <p className="mt-4 max-w-sm leading-relaxed">
              Free preparation for HAT and USAT: past papers, full mocks with the official weightage and a worked solution for
              every question.
            </p>
            <p lang="ur" dir="rtl" className="urdu mt-3 text-left text-lg text-amber-200">
              آپ کا اگلا قدم یہیں سے شروع ہوتا ہے
            </p>
            <p className="mt-4 text-sm">
              Questions? Email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-white underline-offset-2 hover:text-amber-200 hover:underline">
                {SUPPORT_EMAIL}
              </a>
            </p>
            <ContactLinks className="mt-5 hidden group-has-[[data-landing-hero]]/public:flex" />
          </div>
          {FOOTER_LINKS.map((col) => (
            <div key={col.title}>
              <h2 className="text-sm font-bold text-white">{col.title}</h2>
              <ul className="mt-3 space-y-0.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="inline-flex min-h-11 items-center transition-colors hover:text-amber-200 md:min-h-8">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="relative border-t border-white/10">
          <p className="container-page py-5 text-xs text-blue-50/60">
            © {new Date().getFullYear()} HATroom. Preparation platform for HAT and USAT in Pakistan.
          </p>
        </div>
      </footer>
    </div>
  );
}
