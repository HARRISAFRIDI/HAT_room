"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { SITE_URL } from "@/lib/site";

const key = "hatroom.analytics";
const changed = "hatroom-analytics-change";
type Choice = "allow" | "decline";
let temporaryChoice: Choice | undefined;

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(changed, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(changed, update);
  };
}

function readChoice() {
  try {
    return temporaryChoice ?? localStorage.getItem(key);
  } catch {
    return temporaryChoice ?? null;
  }
}

function choose(choice: Choice) {
  try {
    localStorage.setItem(key, choice);
    temporaryChoice = undefined;
  } catch {
    temporaryChoice = choice;
  }
  window.dispatchEvent(new Event(changed));
  if (choice === "decline") {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();
      if (name === "_ga" || name === "_ga_NCHRX3GK52") {
        document.cookie = `${name}=; Max-Age=0; Path=/`;
        document.cookie = `${name}=; Max-Age=0; Path=/; Domain=hatrooom.com`;
      }
    }
  }
}

export function AnalyticsChoices() {
  const choice = useSyncExternalStore(subscribe, readChoice, () => undefined);
  return (
    <div className="flex flex-wrap gap-2">
      {(["decline", "allow"] as const).map(value => (
        <button key={value} type="button" aria-pressed={choice === value} onClick={() => choose(value)}
          className="min-h-11 rounded-lg border border-blue-200 bg-white px-3 text-sm font-bold text-blue-900 hover:bg-blue-50 aria-pressed:bg-blue-900 aria-pressed:text-white">
          {value === "allow" ? "Allow analytics" : "Decline analytics"}
        </button>
      ))}
    </div>
  );
}

// Never pass arbitrary path segments, search parameters or page titles to Google.
const pages = new Set([
  "/", "/about", "/about/learn", "/about/past-papers", "/about/practice", "/terms", "/privacy",
  "/hat-test", "/usat-test", "/hat-vs-gat", "/hat-passing-marks", "/usat-registration", "/mock-tests",
  "/dashboard", "/learn", "/practice", "/quizzes", "/mocks", "/past-papers", "/mistakes", "/history",
  "/study-plans", "/memorize", "/memorize/review", "/announcements", "/more", "/forum",
]);

function pageFor(path: string) {
  if (pages.has(path)) return path;
  if (/^\/(hat-test\/hat-(?:[1-4]|general)|usat-test\/usat-(?:e|m|cs|gs|com|a))$/.test(path)) return path;
  if (/^\/prepare\//.test(path)) return "/prepare";
  if (/^\/(learn|memorize|forum)\/[^/]+$/.test(path)) return "/" + path.split("/")[1] + "/detail";
  return null;
}

type TagWindow = Window & { recordPage?: (page: string, referrer: string) => void };

function PageViews({ path, page }: { path: string; page: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const last = useRef<{ path: string; page: string } | null>(null);

  function track() {
    const tag = frame.current?.contentWindow as TagWindow | null;
    if (!tag?.recordPage || last.current?.path === path) return;
    const previous = last.current;
    const source = /^https?:\/\//.test(document.referrer) ? new URL(document.referrer).origin : "";
    tag.recordPage(SITE_URL + page, previous ? SITE_URL + previous.page : source);
    last.current = { path, page };
  }

  useEffect(track, [path, page]);
  // Keep automatic history, form and link listeners away from the application.
  return <iframe aria-hidden="true" tabIndex={-1} className="invisible fixed left-0 top-0 h-px w-px"
    title="Google Analytics" src="/analytics.html" referrerPolicy="no-referrer"
    ref={frame} onLoad={track} />;
}

export function Analytics() {
  const path = usePathname();
  const page = pageFor(path);
  const choice = useSyncExternalStore(subscribe, readChoice, () => undefined);
  if (!page || choice === undefined || !["hatrooom.com", "www.hatrooom.com"].includes(location.hostname)) return null;
  if (choice === "allow") return <PageViews path={path} page={page} />;
  if (choice === "decline" || path === "/privacy") return null;
  return (
    <aside aria-label="Analytics preferences" className="fixed inset-x-3 bottom-4 z-40 mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-white p-4 text-sm text-slate-800 shadow-xl">
      <p className="min-w-52 flex-1">
        May we use Google Analytics cookies to learn which pages people visit?{" "}
        <a href="/privacy#analytics" className="font-semibold text-blue-800 underline">Privacy settings</a>
      </p>
      <AnalyticsChoices />
    </aside>
  );
}
