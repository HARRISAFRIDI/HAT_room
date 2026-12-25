import type { MetadataRoute } from "next";

import { CATEGORY_GUIDES } from "@/lib/category-guides";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly") => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1, "weekly"),
    page("/hat-test", 0.9, "monthly"),
    page("/usat-test", 0.9, "monthly"),
    page("/past-papers", 0.9, "monthly"),
    page("/mock-tests", 0.9, "monthly"),
    page("/practice", 0.8, "monthly"),
    page("/learn", 0.8, "monthly"),
    page("/hat-passing-marks", 0.8, "monthly"),
    page("/usat-registration", 0.8, "monthly"),
    page("/hat-vs-gat", 0.8, "monthly"),
    ...CATEGORY_GUIDES.map((g) => page(`/${g.exam.toLowerCase()}-test/${g.slug}`, 0.8, "monthly")),
    page("/about", 0.5, "monthly"),
    page("/privacy", 0.2, "yearly"),
    page("/terms", 0.2, "yearly"),
  ];
}
