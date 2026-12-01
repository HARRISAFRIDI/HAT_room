import Link from "next/link";

import { cn } from "@/lib/utils";

/** Mark: three ascending steps (progress, step by step). Pure SVG, no image request. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("h-8 w-8", className)}>
      <rect width="32" height="32" rx="8" fill="#2563eb" />
      <rect x="6" y="19" width="6" height="7" rx="1.5" fill="#93c5fd" />
      <rect x="13" y="13" width="6" height="13" rx="1.5" fill="#dbeafe" />
      <rect x="20" y="6" width="6" height="20" rx="1.5" fill="#ffffff" />
    </svg>
  );
}

export function Logo({ href = "/", inverted = false, className }: { href?: string; inverted?: boolean; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="HATroom home">
      <LogoMark />
      <span className={cn("text-lg font-extrabold tracking-tight", inverted ? "text-white" : "text-forest-950")}>
        HAT<span className={cn("font-semibold", inverted ? "text-forest-100" : "text-blue-600")}>room</span>
      </span>
    </Link>
  );
}
