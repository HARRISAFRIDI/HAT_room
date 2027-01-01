import type { NextConfig } from "next";

// Server-only: where the FastAPI backend lives. The browser never calls it directly;
// /api/v1/* is proxied same-origin (no CORS preflight, first-party cookies).
const API_TARGET = (process.env.API_PROXY_TARGET ?? "http://127.0.0.1:8000").replace(/\/$/, "");

// Trimmed: a stray tab/space in the Vercel setting would break the CSP and image host.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_HOST?.trim() || undefined;
const isDev = process.env.NODE_ENV !== "production";

// Google scripts are allowed only inside the dedicated analytics document.
const supabase = supabaseHost ? `https://${supabaseHost}` : "https://*.supabase.co";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabase}${isDev ? " ws:" : ""}`,
  "media-src 'self'",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  experimental: {
    // Keep a visited page for 30 s in the browser, so going back to it is instant
    // instead of another round trip. Actions call router.refresh(), which drops it.
    staleTimes: { dynamic: 30 },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseHost ? [{ protocol: "https", hostname: supabaseHost }] : [],
  },
  // One address for Google: the old vercel.app address forwards to hatrooom.com.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "hatroom.vercel.app" }],
        destination: "https://hatrooom.com/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${API_TARGET}/api/v1/:path*` }];
  },
  async headers() {
    return [
      {
        source: "/((?!analytics\\.html$).*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
      {
        source: "/analytics.html",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Content-Security-Policy", value: [
            "default-src 'none'",
            "script-src 'unsafe-inline' https://www.googletagmanager.com",
            "connect-src https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
            "img-src https://*.google-analytics.com https://*.googletagmanager.com",
            "frame-ancestors 'self'",
            "base-uri 'none'",
            "form-action 'none'",
          ].join("; ") },
        ],
      },
    ];
  },
};

export default nextConfig;
