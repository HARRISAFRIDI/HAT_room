import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/hatroom-logo.png";
import { cn } from "@/lib/utils";

/** The HATroom logo image (book + graduation cap). Next.js serves a small, compressed copy. */
export function LogoMark({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src={logo}
      alt=""
      aria-hidden
      sizes="(max-width: 640px) 64px, 96px"
      priority={priority}
      className={cn("h-9 w-9 shrink-0 rounded-lg", className)}
    />
  );
}

/** Big logo for hero areas (landing page, sign-in). */
export function LogoBadge({ className }: { className?: string }) {
  return (
    <Image
      src={logo}
      alt="HATroom logo"
      sizes="(max-width: 640px) 160px, 240px"
      priority
      className={cn("h-40 w-40 rounded-3xl shadow-[0_20px_40px_-20px_rgb(37_99_235/0.6)]", className)}
    />
  );
}

export function Logo({ href = "/", inverted = false, className }: { href?: string; inverted?: boolean; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="HATroom home">
      <LogoMark priority />
      <span className={cn("text-lg font-extrabold tracking-tight", inverted ? "text-white" : "text-forest-950")}>
        HAT<span className={cn("font-semibold", inverted ? "text-forest-100" : "text-blue-600")}>room</span>
      </span>
    </Link>
  );
}
