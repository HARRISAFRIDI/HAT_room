import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

/** Public pages are open to search engines; the app behind the login is not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin",
          "/dashboard",
          "/attempt",
          "/results",
          "/history",
          "/profile",
          "/account",
          "/onboarding",
          "/logout",
          "/premium",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
