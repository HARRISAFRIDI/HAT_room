import type { NextConfig } from "next";

// Server-only: where the FastAPI backend lives. The browser never calls it directly;
// /api/v1/* is proxied same-origin (no CORS preflight, first-party cookies).
const API_TARGET = (process.env.API_PROXY_TARGET ?? "http://127.0.0.1:8000").replace(/\/$/, "");

// Trimmed: a stray tab/space in the Vercel setting would break the CSP and image host.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_HOST?.trim() || undefined;
const isDev = process.env.NODE_ENV !== "production";

// Content-Security-Policy. Next.js needs inline scripts for hydration ('unsafe-inline'),
// but everything is limited to our own origin: no third-party scripts, no plugins, no
// framing, forms only post here. Supabase is allowed for question images and the
// browser's direct, signed uploads.
const supabase = supabaseHost ? `https://${supabaseHost}` : "https://*.supabase.co";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabase}${isDev ? " ws:" : ""}`,
  "media-src 'self'",
  // The Dogar USAT book is read in a frame from private Supabase storage.
  `frame-src 'self' ${supabase}`,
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
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
