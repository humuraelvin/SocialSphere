"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Bookmark, Compass, Home, LogOut, Moon, RotateCcw, Sun, User as UserIcon } from "lucide-react";
import { useStore } from "@/lib/store";
import { Logo } from "@/components/Logo";
import { Avatar } from "@/components/Avatar";
import { RightRail } from "@/components/RightRail";
import { useToast } from "@/components/Toast";
import { fullName } from "@/lib/util";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { hydrated, currentUser, unreadCount, logout, state, setTheme, resetDemo } = useStore();
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  useEffect(() => {
    if (hydrated && !currentUser) router.replace("/");
  }, [hydrated, currentUser, router]);

  if (!hydrated || !currentUser) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="skeleton h-10 w-40" />
        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_2fr]">
          <div className="skeleton h-64" />
          <div className="space-y-4">
            <div className="skeleton h-28" />
            <div className="skeleton h-60" />
            <div className="skeleton h-60" />
          </div>
        </div>
      </div>
    );
  }

  const nav = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/notifications", label: "Notifications", icon: Bell, badge: unreadCount },
    { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
    { href: `/u/${currentUser.handle}`, label: "Profile", icon: UserIcon },
  ];
  const isActive = (href: string) => pathname === href || (href !== "/home" && pathname.startsWith(href + "/"));
  const dark = state.theme === "dark";

  return (
    <div className="min-h-screen bg-bg">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-bg/85 px-4 py-3 backdrop-blur md:hidden">
        <Logo href="/home" />
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Toggle theme" className="btn btn-ghost h-9 w-9 p-0" onClick={() => setTheme(dark ? "light" : "dark")}>
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link href={`/u/${currentUser.handle}`} aria-label="Your profile">
            <Avatar user={currentUser} size="sm" />
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-3 md:grid-cols-[220px_minmax(0,1fr)] md:px-5 lg:grid-cols-[240px_minmax(0,1fr)_300px] xl:gap-8">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen flex-col py-6 md:flex">
          <div className="px-2">
            <Logo href="/home" />
          </div>
          <nav className="mt-8 flex flex-col gap-1" aria-label="Primary">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="nav-link" aria-current={isActive(n.href) ? "page" : undefined}>
                <n.icon className="h-5 w-5" />
                <span className="flex-1">{n.label}</span>
                {n.badge ? (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-ink">{n.badge}</span>
                ) : null}
              </Link>
            ))}
          </nav>

          <div className="mt-auto space-y-3">
            <div className="card p-3 text-xs text-muted">
              <p className="font-semibold text-text">Demo mode</p>
              <p className="mt-1">Data is stored in your browser. Nothing is sent to a server.</p>
              <button
                type="button"
                onClick={() => { resetDemo(); toast("Demo data reset"); }}
                className="mt-2 inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset demo data
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setTheme(dark ? "light" : "dark")} className="btn btn-ghost flex-1 text-sm">
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />} {dark ? "Light" : "Dark"}
              </button>
              <button type="button" onClick={() => { logout(); router.push("/"); }} className="btn btn-ghost text-sm" aria-label="Sign out">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
            <Link href={`/u/${currentUser.handle}`} className="card flex items-center gap-3 p-3 hover:border-accent">
              <Avatar user={currentUser} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{fullName(currentUser)}</p>
                <p className="truncate text-xs text-muted">@{currentUser.handle}</p>
              </div>
            </Link>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 pb-24 pt-4 md:py-6">{children}</main>

        {/* Right rail */}
        <aside className="sticky top-0 hidden h-screen overflow-y-auto py-6 lg:block scrollbar-thin">
          <RightRail />
        </aside>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border bg-bg/90 px-2 py-2 backdrop-blur md:hidden" aria-label="Primary">
        {nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-label={n.label}
            aria-current={isActive(n.href) ? "page" : undefined}
            className={`relative rounded-xl p-2.5 ${isActive(n.href) ? "text-accent" : "text-muted"}`}
          >
            <n.icon className="h-6 w-6" />
            {n.badge ? <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-accent" /> : null}
          </Link>
        ))}
      </nav>
    </div>
  );
}
