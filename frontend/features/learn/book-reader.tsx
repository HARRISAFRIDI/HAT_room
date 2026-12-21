"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Loader2, X } from "lucide-react";

import type { PDFDocumentProxy } from "pdfjs-dist";

/** Pages drawn as soon as the book opens; the rest load one by one as you scroll. */
const FIRST_PAGES = 10;
/** Bytes per request: about four scanned pages. */
const CHUNK = 256 * 1024;

/**
 * Reads a PDF page by page with PDF.js. The file is stored "fast web view", so only
 * the bytes for the pages on screen are downloaded, not the whole book.
 */
export function BookReader({ url, size, title, pages }: { url: string; size: number; title: string; pages: number }) {
  const router = useRouter();
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [ratio, setRatio] = useState(1.414); // height / width, from page 1
  const [error, setError] = useState(false);
  const [current, setCurrent] = useState(1);

  useEffect(() => {
    let cancelled = false;
    let task: { destroy: () => Promise<void> } | null = null;
    (async () => {
      try {
        // Fetch byte ranges ourselves: storage hides the headers PDF.js uses to detect
        // range support, and without them it would download the whole book first.
        const get = async (begin: number, end: number) => {
          const r = await fetch(url, { headers: { Range: `bytes=${begin}-${end - 1}` } });
          if (!r.ok) throw new Error(`range ${r.status}`);
          return new Uint8Array(await r.arrayBuffer());
        };
        // Load the reader and the start of the book at the same time.
        const [pdfjs, head] = await Promise.all([import("pdfjs-dist"), get(0, Math.min(CHUNK, size))]);
        pdfjs.GlobalWorkerOptions.workerSrc = `/pdfjs/pdf.worker-${pdfjs.version}.min.mjs`;
        class Ranges extends pdfjs.PDFDataRangeTransport {
          override requestDataRange(begin: number, end: number) {
            get(begin, end).then(
              (bytes) => this.onDataRange(begin, bytes),
              () => setError(true),
            );
          }
        }
        const loading = pdfjs.getDocument({
          range: new Ranges(size, head),
          rangeChunkSize: CHUNK,
          disableAutoFetch: true, // fetch only what is drawn
        });
        task = loading;
        const loaded = await loading.promise;
        const first = await loaded.getPage(1);
        const vp = first.getViewport({ scale: 1 });
        if (cancelled) return;
        setRatio(vp.height / vp.width);
        setDoc(loaded);
      } catch {
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [url, size]);

  const total = doc?.numPages ?? pages;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur">
        <p className="min-w-0 truncate text-sm font-semibold text-slate-700">
          {title} <span className="tabular font-normal text-slate-400">· page {current} of {total}</span>
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:inline-flex"
          >
            <ExternalLink className="h-4 w-4" aria-hidden /> New tab
          </a>
          <button
            type="button"
            onClick={() => router.push("/learn")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-sm font-semibold text-white hover:bg-slate-700"
          >
            <X className="h-4 w-4" aria-hidden /> Close book
          </button>
        </div>
      </div>

      {error ? (
        <p className="px-4 py-10 text-center text-sm text-slate-600">
          The book could not be shown here.{" "}
          <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-700 underline">
            Open it in a new tab
          </a>{" "}
          instead.
        </p>
      ) : !doc ? (
        <p className="flex items-center justify-center gap-2 px-4 py-16 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Opening the book…
        </p>
      ) : (
        <div className="mx-auto max-w-3xl space-y-3 p-3 sm:p-5">
          {Array.from({ length: total }, (_, i) => (
            <Page key={i} doc={doc} n={i + 1} ratio={ratio} eager={i < FIRST_PAGES} onSeen={setCurrent} />
          ))}
        </div>
      )}
    </div>
  );
}

/** One page: drawn at once for the first pages, otherwise when it scrolls near. */
function Page({
  doc,
  n,
  ratio,
  eager,
  onSeen,
}: {
  doc: PDFDocumentProxy;
  n: number;
  ratio: number;
  eager: boolean;
  onSeen: (n: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(eager);
  const [drawn, setDrawn] = useState(false);

  // Load when within about two screens; report the page being read.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "1600px 0px" });
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && onSeen(n), { threshold: 0.5 });
    load.observe(el);
    seen.observe(el);
    return () => {
      load.disconnect();
      seen.disconnect();
    };
  }, [n, onSeen]);

  useEffect(() => {
    if (!near || drawn) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    (async () => {
      try {
        const page = await doc.getPage(n);
        const el = canvas.current;
        const width = box.current?.clientWidth ?? 800;
        if (!el || cancelled) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const vp = page.getViewport({ scale: (width / page.getViewport({ scale: 1 }).width) * dpr });
        el.width = Math.floor(vp.width);
        el.height = Math.floor(vp.height);
        task = page.render({ canvas: el, viewport: vp });
        await task.promise;
        if (!cancelled) setDrawn(true);
      } catch {
        /* cancelled or a bad page: leave the placeholder */
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [near, drawn, doc, n]);

  return (
    <div
      ref={box}
      className="relative overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-slate-200"
      style={{ aspectRatio: `1 / ${ratio}` }}
    >
      <canvas ref={canvas} className="block h-full w-full" aria-label={`Page ${n}`} />
      {!drawn && (
        <span className="absolute inset-0 grid place-items-center text-sm text-slate-400">
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Page {n}
          </span>
        </span>
      )}
    </div>
  );
}
