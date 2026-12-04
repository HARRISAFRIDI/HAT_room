import { NextResponse, type NextRequest } from "next/server";

import { safeNext } from "@/lib/safe-next";

const SESSION = "qadam_session";
const API = (process.env.API_PROXY_TARGET ?? "http://127.0.0.1:8000").replace(/\/$/, "") + "/api/v1";

// Signs out: revokes the token on the server (so a copied cookie stops working),
// then clears the cookie. Also used to recover from an expired session.
export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION)?.value;
  if (token) {
    await fetch(`${API}/auth/logout`, {
      method: "POST",
      headers: { cookie: `${SESSION}=${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    }).catch(() => {});
  }
  const next = safeNext(req.nextUrl.searchParams.get("next"), "");
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = next ? `?next=${encodeURIComponent(next)}` : "";
  const res = NextResponse.redirect(url);
  res.cookies.delete(SESSION);
  return res;
}
