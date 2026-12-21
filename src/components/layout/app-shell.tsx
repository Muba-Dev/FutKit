"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CircleCheckBig, Download, Home, LayoutGrid, Wrench, Shield, Bell, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Home", icon: Home },
  { href: "/hub", label: "My Hub", icon: LayoutGrid },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/cbt/mth101", label: "CBT Practice", icon: CircleCheckBig },
  { href: "/tools", label: "Tools", icon: Wrench },
  { href: "/library", label: "Offline Library", icon: Download },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("fk-theme");
    const isDark = saved === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("fk-theme", next ? "dark" : "light");
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:flex flex-col sticky top-0 h-screen border-r bg-[var(--bg-elev)] px-5 py-7">
        <Link href="/" className="flex items-center gap-3 px-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1E1B4B] to-indigo-600 text-white flex items-center justify-center font-extrabold">FK</div>
          <div>
            <div className="text-xl font-extrabold tracking-tight">Fut<span className="text-indigo-500">Kit</span></div>
            <div className="text-[11px] font-semibold text-[var(--soft)]">FUTMINNA Academic Hub</div>
          </div>
        </Link>
        <div className="text-[11px] font-bold uppercase tracking-widest text-[var(--soft)] px-3 mb-2">Main</div>
        <nav className="space-y-1">
          {nav.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={cn("flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-colors", active ? "bg-indigo-50 text-[#1E1B4B] dark:bg-indigo-950/40 dark:text-indigo-200" : "text-[var(--muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]")}>
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 text-[11px] font-bold uppercase tracking-widest text-[var(--soft)] px-3 mb-2">Workspace</div>
        <Link href="/admin" className={cn("flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold", pathname.startsWith("/admin") ? "bg-indigo-50 text-[#1E1B4B] dark:bg-indigo-950/40 dark:text-indigo-200" : "text-[var(--muted)] hover:bg-[var(--bg-subtle)]")}>
          <Shield size={18} /> <span>Admin Portal</span>
        </Link>
        <div className="mt-auto pt-5 border-t">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-subtle)] border">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 text-white flex items-center justify-center text-sm font-bold">MA</div>
            <div>
              <div className="text-sm font-bold">Mubarak A.</div>
              <div className="text-[11px] text-[var(--soft)]">200L • Computer Science</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 h-[72px] border-b bg-[color:color-mix(in_srgb,var(--bg)_85%,transparent)] backdrop-blur flex items-center justify-between gap-4 px-4 lg:px-8">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Link href="/" className="lg:hidden flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1E1B4B] to-indigo-600 text-white flex items-center justify-center font-extrabold text-sm">FK</div>
              <span className="font-extrabold text-lg">Fut<span className="text-indigo-500">Kit</span></span>
            </Link>
            <div className="hidden md:flex items-center relative w-full max-w-[560px]">
              <Search size={18} className="absolute left-3 text-[var(--soft)]" />
              <input className="input pl-10 pr-12" placeholder="Search courses, topics, or PQs..." aria-label="Search courses, topics, or past questions" />
              <kbd className="absolute right-3 text-[11px] font-semibold text-[var(--soft)] bg-[var(--bg-subtle)] border px-1.5 py-0.5 rounded">/</kbd>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="btn-outline h-10 w-10 p-0" aria-label="Toggle dark mode" title="Toggle dark mode">
              {dark ? "☀️" : "🌙"}
            </button>
            <button className="btn-outline h-10 w-10 p-0 relative" aria-label="Notifications">
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <Link href="/cbt/mth101" className="btn-primary h-10 px-4 hidden sm:inline-flex">Quick CBT</Link>
          </div>
        </header>

        <main className="flex-1 px-4 lg:px-8 py-6 lg:py-8 pb-24 lg:pb-10">{children}</main>
      </div>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-[color:color-mix(in_srgb,var(--bg-elev)_94%,transparent)] backdrop-blur px-2 pb-[calc(8px+env(safe-area-inset-bottom))] pt-2 flex justify-around">
        {[
          { href: "/", label: "Home", icon: Home },
          { href: "/courses", label: "Courses", icon: BookOpen },
          { href: "/cbt/mth101", label: "CBT", icon: CircleCheckBig },
          { href: "/tools", label: "Tools", icon: Wrench },
          { href: "/library", label: "Library", icon: Download },
        ].map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-1 px-3 py-2 rounded-xl min-w-[64px] text-[10px] font-bold", active ? "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-200" : "text-[var(--soft)]")}>
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
