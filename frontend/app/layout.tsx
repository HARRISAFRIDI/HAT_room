import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";

import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Analytics } from "@/components/analytics";

// One variable font file covers every weight we use (400-800).
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

// Urdu phrases on the landing page and dashboard only. Not preloaded: the file is
// large, and the browser fetches it only on pages that actually render Urdu text
// (the `urdu` utility). One weight, because only 400 is used.
const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-nastaliq",
});

const DESCRIPTION =
  "Prepare for the HEC HAT and USAT tests free: past papers, full-length mock tests with the official weightage, subject practice, lessons and a worked solution for every MCQ.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "HATroom: HAT & USAT Test Preparation, Past Papers and Mock Tests", template: "%s | HATroom" },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "HAT test",
    "USAT test",
    "HAT test preparation",
    "USAT test preparation",
    "HEC HAT",
    "HEC USAT",
    "HAT past papers",
    "USAT past papers",
    "HAT mock test",
    "USAT mock test",
    "Higher Education Aptitude Test",
    "Undergraduate Studies Admission Test",
    "ETC HEC test",
    "Pakistan",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: SITE_URL,
    locale: "en_PK",
    title: "HATroom: HAT & USAT Test Preparation",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: "HATroom: HAT & USAT Test Preparation", description: DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  // Set in Vercel once Google Search Console gives the code (HTML tag method).
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: "#1e5fd6",
  // Light-only site: stops Chrome/Android "auto dark mode" from inverting the page.
  colorScheme: "only light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${nastaliq.variable}`}>
      <body className="min-h-dvh">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
