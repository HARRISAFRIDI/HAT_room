"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Bell,
  ChartNoAxesCombined,
  BookOpen,
  Brain,
  CalendarCheck,
  ClipboardList,
  Crown,
  FileQuestion,
  FileText,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Megaphone,
  Menu,
  MessagesSquare,
  Network,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Repeat,
  ScrollText,
  Target,
  Timer,
  Trash2,
  Upload,
  UserRound,
  Users,
  Sparkles,
  Wallet,
  X,
  Zap,
} from "lucide-react";

import { Logo, LogoMark } from "@/components/shared/logo";
import { VisitTracker } from "@/features/admin/visit-tracker";
import { useUnreadAnnouncements } from "@/features/announcements/use-unread";
import type { Me } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const SIDEBAR_COOKIE = "hatroom_sidebar";

type Item = { href: string; label: string; icon: typeof Target; soon?: boolean; exact?: boolean; hot?: boolean; badge?: string };
type Group = { title?: string; items: Item[] };

const STUDENT: Group[] = [
  { items: [{ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true }] },
  {
    title: "Prepare",
    items: [
      { href: "/study-plans", label: "Study Plans", icon: CalendarCheck },
      { href: "/past-papers", label: "Past Papers", icon: ScrollText, hot: true },
      { href: "/learn", label: "Learn", icon: BookOpen },
      { href: "/practice", label: "Practice", icon: Target },
      { href: "/quizzes", label: "Quizzes", icon: Zap },
      { href: "/mocks", label: "Mock Tests", icon: Timer },
      { href: "/memorize", label: "Memorize", icon: Brain },
      { href: "/mistakes", label: "Mistake Notebook", icon: NotebookPen },
    ],
  },
  {
    title: "Community",
    items: [
      { href: "/announcements", label: "Announcements", icon: Megaphone },
      { href: "/forum", label: "Discussion Forum", icon: MessagesSquare },
      { href: "/more", label: "More", icon: LayoutGrid },
    ],
  },
];

const ADMIN: Group[] = [
  { items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true }] },
  {
    title: "Content",
    items: [
      { href: "/admin/import", label: "Import", icon: Upload },
      { href: "/admin/questions", label: "Question bank", icon: FileQuestion },
      { href: "/admin/past-papers", label: "Past papers", icon: ScrollText },
      { href: "/admin/lessons", label: "Learning lessons", icon: BookOpen },
      { href: "/admin/mocks", label: "Mock tests", icon: ClipboardList },
      { href: "/admin/decks", label: "Flashcards", icon: Brain },
      { href: "/admin/essays", label: "Essays", icon: PenLine },
    ],
  },
  {
    title: "Setup",
    items: [
      { href: "/admin/papers", label: "Paper files", icon: FileText },
      { href: "/admin/taxonomy", label: "Structure", icon: Network },
    ],
  },
  {
    title: "People",
    items: [
      { href: "/admin/students", label: "Students", icon: Users },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
      { href: "/admin/ai", label: "AI settings", icon: Sparkles },
      { href: "/admin/payments", label: "Payments", icon: Wallet },
      { href: "/admin/finance", label: "Finance", icon: ChartNoAxesCombined },
      { href: "/admin/forum", label: "Forum", icon: MessagesSquare },
    ],
  },
];

export function AppShell({
  me,
  admin = false,
  initialCollapsed = false,
  children,
}: {
  me: Me;
  admin?: boolean;
  initialCollapsed?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  // The phone drawer remembers the page it was opened on, so it closes by itself after navigating.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const mobileOpen = openOn === pathname;
  const setMobileOpen = (open: boolean) => setOpenOn(open ? pathname : null);

  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? "collapsed" : "open"}; path=/; max-age=31536000; samesite=lax`;
  }

  const unread = useUnreadAnnouncements(me.id, pathname, !admin);
  const groups = admin ? ADMIN : STUDENT;
  const home = admin ? "/admin" : "/dashboard";

  return (
    <div className="min-h-dvh">
      {/* Phone top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-surface/95 px-4 md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="grid h-9 w-9 place-items-center rounded-lg text-ink-soft hover:bg-sage-100"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
        <Logo href={home} />
        {!admin && <BellLink unread={unread} active={pathname === "/announcements"} className="ml-auto text-ink-soft hover:bg-sage-100" />}
      </header>

      {/* Drawer backdrop (phones) */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-ink/40 md:hidden"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-linear-to-b from-[#0b1a3a] via-[#0d2150] to-[#0b1a3a] text-slate-300 shadow-[4px_0_24px_-12px_rgb(11_26_58/0.5)] transition-[width,transform] duration-200 md:z-30",
          mobileOpen ? "translate-x-0 shadow-raised" : "-translate-x-full md:translate-x-0",
          collapsed ? "md:w-[76px]" : "md:w-64",
        )}
        aria-label="Main navigation"
      >
        {/* Brand + collapse */}
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(circle_at_30%_0%,rgb(30_95_214/0.45),transparent_70%)]"
          aria-hidden
        />
        <div className={cn("relative flex h-16 shrink-0 items-center gap-2 border-b border-white/10 px-4", collapsed && "md:justify-center md:px-0")}>
          <span className={cn(collapsed && "md:hidden")}>
            <Logo href={home} inverted />
          </span>
          {collapsed && (
            <Link href={home} className="hidden md:block" aria-label="HATroom home">
              <LogoMark />
            </Link>
          )}
          {!admin && !collapsed && (
            <BellLink unread={unread} active={pathname === "/announcements"} className="ml-auto hidden text-slate-300 hover:bg-white/10 hover:text-white md:grid" />
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="ml-auto grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {!admin && collapsed && (
          <BellLink unread={unread} active={pathname === "/announcements"} className="mx-auto mt-3 hidden text-slate-300 hover:bg-white/10 hover:text-white md:grid" />
        )}

        {/* Test track */}
        {!admin && me.preferred_category && (
          <div className={cn("relative px-3 pb-2 pt-4", collapsed && "md:hidden")}>
            <Link
              href="/account#track"
              className="flex items-center gap-3 rounded-xl bg-white/[0.06] px-3 py-2.5 ring-1 ring-inset ring-white/10 transition-colors hover:bg-white/10"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-linear-to-br from-[#3a78e0] to-forest-900 text-[11px] font-extrabold text-white shadow-[0_4px_12px_-4px_rgb(30_95_214/0.8)]">
                {me.target_exam}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400">Your track</span>
                <span className="block text-sm font-bold leading-snug text-white [overflow-wrap:anywhere]">{me.preferred_category_name ?? me.preferred_category}</span>
              </span>
              <Repeat className="h-4 w-4 shrink-0 text-blue-300" aria-label="Switch test" />
            </Link>
          </div>
        )}
        {admin && (
          <p className={cn("relative px-5 pb-2 pt-4 text-xs font-bold uppercase tracking-wide text-blue-300", collapsed && "md:hidden")}>
            Admin panel
          </p>
        )}

        <nav className="relative flex-1 overflow-y-auto px-3 pb-4 pt-2 [scrollbar-color:rgb(255_255_255/0.15)_transparent] [scrollbar-width:thin]">
          {groups.map((g, gi) => (
            <div key={gi} className={cn(gi > 0 && "mt-5")}>
              {g.title && (
                <p className={cn("mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500", collapsed && "md:hidden")}>
                  {g.title}
                </p>
              )}
              {g.title && collapsed && <hr className="mx-3 mb-2 hidden border-white/10 md:block" />}
              <ul className="space-y-0.5">
                {g.items.map((it) => (
                  <li key={it.href}>
                    <NavItem item={it} active={isActive(pathname, it)} collapsed={collapsed} />
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Account: scrolls with the menu, so it never covers the links above. */}
          <div className="mt-5 space-y-1 border-t border-white/10 pt-4">
          <p className={cn("mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500", collapsed && "md:hidden")}>Account</p>
          {/* Premium switched off for the site: nothing to buy, so only paid students see it. */}
          {!admin && (me.premium_enabled !== false || me.is_premium) && (
            <NavItem
              item={{ href: "/premium", label: "Premium", icon: Crown, badge: me.is_premium ? "Active" : "Get it" }}
              active={pathname.startsWith("/premium")}
              collapsed={collapsed}
            />
          )}
          {!admin && (
            <NavItem
              item={{ href: "/account", label: "My Account", icon: UserRound }}
              active={pathname.startsWith("/account")}
              collapsed={collapsed}
            />
          )}
          {me.role === "admin" && (
            <NavItem
              item={{ href: admin ? "/dashboard" : "/admin", label: admin ? "Student view" : "Admin panel", icon: admin ? UserRound : LayoutGrid }}
              active={false}
              collapsed={collapsed}
            />
          )}
          <div className={cn("flex items-center gap-3 rounded-xl bg-white/[0.04] px-2 py-2 ring-1 ring-inset ring-white/5", collapsed && "md:justify-center md:bg-transparent md:px-0 md:ring-0")}>
            <span
              title={me.full_name}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-linear-to-br from-amber-300 to-amber-500 text-xs font-extrabold text-[#0b1a3a]"
            >
              {initials(me.full_name)}
            </span>
            <span className={cn("min-w-0 flex-1", collapsed && "md:hidden")}>
              <span className="block truncate text-sm font-bold text-white">{me.full_name}</span>
              <span className="block truncate text-xs text-slate-400">{me.email}</span>
            </span>
            {/* Plain <a>: a prefetching <Link> would log the user out. */}
            <a
              href="/logout"
              title="Log out"
              aria-label="Log out"
              className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-rose-500/15 hover:text-rose-300", collapsed && "md:hidden")}
            >
              <LogOut className="h-4 w-4" aria-hidden />
            </a>
          </div>
          {me.role !== "admin" && (
            <Link
              href="/account#leave"
              className={cn("flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-400 hover:text-rose-300", collapsed && "md:hidden")}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete profile
            </Link>
          )}
          </div>
        </nav>

        {/* Footer: only the collapse switch, on wide screens */}
        <div className="relative hidden shrink-0 border-t border-white/10 p-2 md:block">
          <button
            type="button"
            onClick={toggle}
            className="hidden w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white md:flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="mx-auto h-5 w-5" aria-hidden /> : <PanelLeftClose className="h-5 w-5" aria-hidden />}
            {!collapsed && "Collapse"}
          </button>
        </div>
      </aside>

      <div className={cn("relative transition-[padding] duration-200", collapsed ? "md:pl-[76px]" : "md:pl-64")}>
        <span
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_50%_-10%,rgb(30_95_214/0.13),transparent_65%)]"
          aria-hidden
        />
        <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6 md:py-8 lg:px-8">{children}</main>
        {!admin && <VisitTracker />}
      </div>
    </div>
  );
}

/** Small bell that opens the announcements, with a red dot while some are unread. */
function BellLink({ active, unread, className }: { active: boolean; unread: boolean; className: string }) {
  return (
    <Link
      href="/announcements"
      aria-label={unread ? "Announcements, new" : "Announcements"}
      title={unread ? "New announcements" : "Announcements"}
      aria-current={active ? "page" : undefined}
      className={cn("relative grid h-9 w-9 shrink-0 place-items-center rounded-lg transition-colors", className)}
    >
      <Bell className={cn("h-[18px] w-[18px]", active && "fill-current")} aria-hidden />
      {unread && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" aria-hidden />}
    </Link>
  );
}

function isActive(pathname: string, it: Item) {
  if (it.exact) return pathname === it.href;
  if (it.href === "/practice") return pathname.startsWith("/practice") || pathname.startsWith("/prepare");
  return pathname === it.href || pathname.startsWith(`${it.href}/`);
}

function NavItem({ item, active, collapsed }: { item: Item; active: boolean; collapsed: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-200",
        active
          ? "bg-linear-to-r from-forest-900 to-[#2f6fe0] text-white shadow-[0_8px_20px_-8px_rgb(30_95_214/0.9)]"
          : item.hot
            ? "bg-amber-400/10 text-amber-100 ring-1 ring-inset ring-amber-400/30 hover:bg-amber-400/15"
            : "text-slate-300 hover:bg-white/[0.06] hover:text-white",
        collapsed && "md:justify-center md:px-0",
      )}
    >
      <Icon
        className={cn("h-5 w-5 shrink-0", active ? "text-white" : item.hot ? "text-amber-300" : "text-slate-400 group-hover:text-white")}
        aria-hidden
      />
      <span className={cn("flex-1 truncate", collapsed && "md:sr-only")}>{item.label}</span>
      {item.hot && !active && (
        <span className={cn("rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0b1a3a]", collapsed && "md:hidden")}>
          Must do
        </span>
      )}
      {item.hot && collapsed && <span className="absolute right-1.5 top-1.5 hidden h-2 w-2 rounded-full bg-amber-400 md:block" aria-hidden />}
      {item.badge && (
        <span className={cn("rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0b1a3a]", collapsed && "md:hidden")}>
          {item.badge}
        </span>
      )}
      {item.soon && (
        <span className={cn("rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-300", collapsed && "md:hidden")}>
          Soon
        </span>
      )}
    </Link>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
