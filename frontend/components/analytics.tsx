"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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
    return temporaryChoice ?? localStorage.getItem(key) ?? "allow";
  } catch {
    return temporaryChoice ?? "decline";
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
          {value === "allow" ? "Analytics on" : "Analytics off"}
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

function AccountAnalytics({ path, page }: { path: string; page: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    let request: AbortController | undefined;
    async function checkAccount() {
      request?.abort();
      const controller = new AbortController();
      request = controller;
      try {
        const response = await fetch("/analytics-status", {
          cache: "no-store", signal: controller.signal, priority: "low",
        });
        const status = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) setEnabled(status?.enabled === true);
      } catch {
        if (!controller.signal.aborted) setEnabled(false);
      }
    }
    function refresh() {
      if (document.visibilityState === "visible") void checkAccount();
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      request?.abort();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return enabled ? <PageViews path={path} page={page} /> : null;
}

export function Analytics() {
  const path = usePathname();
  const page = pageFor(path);
  const choice = useSyncExternalStore(subscribe, readChoice, () => undefined);
  if (!page || choice !== "allow" || !["hatrooom.com", "www.hatrooom.com"].includes(location.hostname)) return null;
  return <AccountAnalytics path={path} page={page} />;
}
