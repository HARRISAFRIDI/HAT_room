"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { AREA_BY_PATH } from "@/features/admin/student-meta";

/**
 * Tells the API which area of the app a student opened (for the admin student page).
 * Each area is reported once per browser session, so it costs one small request per
 * area and the count means "sessions that opened it", not page loads.
 */
export function VisitTracker() {
  const pathname = usePathname();
  useEffect(() => {
    const area = AREA_BY_PATH[pathname.split("/")[1] ?? ""];
    if (!area) return;
    const key = `hatroom_visit_${area}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      return; // storage blocked: skip rather than report every page load
    }
    fetch("/api/v1/me/visits", {
      method: "POST",
      credentials: "same-origin",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ area }),
    }).catch(() => sessionStorage.removeItem(key));
  }, [pathname]);
  return null;
}
