"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SyncIndicator } from "@/components/sync/SyncIndicator";
import { cn } from "@/lib/cn";

const navItems = [
  { href: "/", label: "Beranda", icon: "🏠", exact: true },
  { href: "/checklist", label: "Checklist", icon: "✓" },
  { href: "/budget", label: "Budget", icon: "💰" },
  { href: "/tamu", label: "Tamu", icon: "👥" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-rose-100/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-rose-700 text-sm text-white shadow-sm">
            JS
          </span>
          <div>
            <p className="font-serif text-lg font-semibold leading-tight text-rose-900">
              Janji Suci
            </p>
            <p className="text-xs text-rose-400">Wedding Planner</p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <SyncIndicator />
          <nav className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-3 py-2 text-sm font-medium transition-colors sm:px-4",
                    active
                      ? "bg-rose-600 text-white"
                      : "text-stone-600 hover:bg-rose-50 hover:text-rose-700",
                  )}
                >
                  <span className="sm:hidden">{item.icon}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
