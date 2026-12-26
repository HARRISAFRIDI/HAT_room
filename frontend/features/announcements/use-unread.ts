"use client";

import { useEffect, useRef, useState } from "react";

import { api } from "@/lib/api/client";
import type { Announcements } from "@/lib/api/types";

const RECHECK = 5 * 60_000;

/**
 * True while there is an announcement the student has not opened yet (the bell's red dot).
 * The ids already seen are kept in this browser, per student. Opening the Announcements
 * page marks everything as seen. Other pages check again at most every five minutes.
 */
export function useUnreadAnnouncements(userId: string, pathname: string, enabled: boolean): boolean {
  const [unread, setUnread] = useState(false);
  const checkedAt = useRef(0);
  const onPage = pathname === "/announcements";

  useEffect(() => {
    if (!enabled || (!onPage && Date.now() - checkedAt.current < RECHECK)) return;
    checkedAt.current = Date.now();
    const key = `hatroom_announcements_seen_${userId}`;
    api<Announcements>("/me/announcements")
      .then((data) => {
        const ids = [...data.test_dates, ...data.news].map((a) => a.id);
        const seen = new Set<number>(JSON.parse(localStorage.getItem(key) ?? "[]"));
        if (onPage) {
          // Keep older ids too: switching between HAT and USAT changes which posts are listed.
          localStorage.setItem(key, JSON.stringify([...new Set([...ids, ...seen])].slice(0, 500)));
          setUnread(false);
        } else {
          setUnread(ids.some((id) => !seen.has(id)));
        }
      })
      .catch(() => {}); // offline or storage blocked: no dot
  }, [userId, pathname, onPage, enabled]);

  return unread && !onPage;
}
