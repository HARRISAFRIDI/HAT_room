import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Info, Library, ShoppingBag } from "lucide-react";

import { pageApi, requireUser, ServerApiError } from "@/lib/api/server";
import type { StudyBookOpen } from "@/lib/api/types";
import { SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { title: "Dogar USAT book", robots: { index: false, follow: false } };

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await requireUser(`/learn/book/${slug}`);
  let book: StudyBookOpen;
  try {
    book = await pageApi<StudyBookOpen>(`/learn/books/${encodeURIComponent(slug)}`, {}, `/learn/book/${slug}`);
  } catch (e) {
    // Storage unavailable or the file not uploaded yet: say so instead of an error page.
    if (e instanceof ServerApiError && e.status >= 500) return <Unavailable />;
    throw e;
  }

  return (
    <div className="space-y-5">
      <Link href="/learn" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to Learn
      </Link>

      <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-emerald-600 to-emerald-900 px-6 py-7 text-white sm:px-8">
        <span className="pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full bg-white/10" aria-hidden />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/35">
              <Library className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-white/80">{book.publisher}</p>
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{book.title}</h1>
              <p className="mt-1 text-sm text-white/80">{book.pages} pages · for USAT students</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-white/90"
            >
              <ExternalLink className="h-4 w-4" aria-hidden /> Open the book
            </a>
            <a
              href={book.order_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-white/15 px-5 text-sm font-semibold text-white ring-1 ring-white/35 transition-colors hover:bg-white/25"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden /> Order the hard copy
            </a>
          </div>
        </div>
      </section>

      <p className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
        <span>
          This book belongs to <b>{book.publisher}</b> and is shared on HATroom with their permission, for students to read.
          Please do not copy or sell it. {book.publisher}: for any copyright concern, email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Dogar USAT book")}`} className="font-semibold underline">
            {SUPPORT_EMAIL}
          </a>{" "}
          and we will respond promptly.
        </span>
      </p>

      {/* Phones open PDFs in their own viewer, so the reader is shown on larger screens only. */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 md:block">
        <iframe src={book.url} title={`${book.title} by ${book.publisher}`} className="h-[85vh] w-full" />
      </div>
      <p className="text-sm text-slate-500 md:hidden">On a phone, tap <b>Open the book</b> to read it in your phone&apos;s PDF viewer.</p>
    </div>
  );
}

function Unavailable() {
  return (
    <div className="space-y-5">
      <Link href="/learn" className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to Learn
      </Link>
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
          <Library className="h-7 w-7" aria-hidden />
        </span>
        <h1 className="mt-4 text-lg font-bold text-slate-900">The book is being added</h1>
        <p className="mt-1 max-w-md text-sm text-slate-500">
          It will be ready to read here soon. Until then, learn with HATroom lessons and practise by subject.
        </p>
        <Link href="/learn" className="mt-5 inline-flex h-11 items-center rounded-lg bg-forest-900 px-5 text-sm font-semibold text-white hover:bg-forest-950">
          Back to HATroom lessons
        </Link>
      </div>
    </div>
  );
}
