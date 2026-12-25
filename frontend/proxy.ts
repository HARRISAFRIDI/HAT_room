import { NextResponse, type NextRequest } from "next/server";

// Edge-fast gate: only checks cookie presence (real validation happens in the API).
const SESSION = "qadam_session";
const PROTECTED = ["/dashboard", "/prepare", "/attempt", "/results", "/history", "/profile", "/admin"];
const AUTH_PAGES = ["/login", "/register"];

/**
 * Addresses with two versions: visitors (and Google) get the public page from
 * app/(public)/about, students who are logged in get their own page.
 * Those /about/<name> addresses are never linked (/about itself is a normal page); the canonical tag names the real address.
 */
const SHARED = ["/past-papers", "/practice", "/learn"];

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const hasSession = Boolean(req.cookies.get(SESSION)?.value);

  if (!hasSession && PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  if (!hasSession && SHARED.includes(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = `/about${pathname}`;
    return NextResponse.rewrite(url);
  }
  if (hasSession && AUTH_PAGES.includes(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/prepare/:path*", "/attempt/:path*", "/results/:path*", "/history/:path*", "/profile/:path*", "/admin/:path*", "/login", "/register", "/past-papers", "/practice", "/learn"],
};
