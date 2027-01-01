import { getMe } from "@/lib/api/server";

// Keep static pages cacheable. Only this private request needs the session.
export async function GET() {
  let enabled = false;
  try {
    const me = await getMe();
    enabled = me === null || (me.role === "student" && !me.is_super_admin);
  } catch {
    // If the account service is unavailable, skip analytics.
  }
  return Response.json({ enabled }, { headers: { "Cache-Control": "private, no-store" } });
}
