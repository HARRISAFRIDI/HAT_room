import { cookies } from "next/headers";

import { AppShell, SIDEBAR_COOKIE } from "@/components/shared/app-shell";
import { requireUser } from "@/lib/api/server";

/** Pages for everyone signed in, admins included: no test has to be chosen first. */
export default async function CommunityLayout({ children }: { children: React.ReactNode }) {
  const [me, jar] = await Promise.all([requireUser(), cookies()]);
  return (
    <AppShell me={me} initialCollapsed={jar.get(SIDEBAR_COOKIE)?.value === "collapsed"}>
      {children}
    </AppShell>
  );
}
