/**
 * Sidebar navigation — desktop
 * Now displays user profile at the bottom.
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";
import { Buddie } from "@/components/mascot/Buddie";
import { cn } from "@/lib/utils/helpers";

const NAV_ITEMS = [
  { href: "/dashboard",  label: "Dashboard",  icon: "📊" },
  { href: "/expenses",   label: "Expenses",   icon: "📤" },
  { href: "/savings",    label: "Goals",      icon: "🎯" },
  { href: "/categories", label: "Categories", icon: "🏷️" },
  { href: "/settings",   label: "Settings",   icon: "⚙️" },
];

interface SidebarProps {
  className?: string;
  user: { name: string; email: string; image: string | null };
}

export function Sidebar({ className, user }: SidebarProps) {
  const pathname = usePathname();

  // Create initials from name e.g. "Pelumi Tosin" → "PT"
  const initials = user.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 w-64 flex-col border-r border-slate-100 bg-white px-4 py-6",
        className
      )}
    >
      {/* Brand */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <Buddie mood="happy" size={36} animate={false} />
        <span className="text-xl font-extrabold text-slate-900">Buddie</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-amber-50 text-amber-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              {/* Active indicator bar */}
              <span
                className={cn(
                  "h-5 w-1 rounded-full transition-all",
                  isActive ? "bg-amber-500" : "bg-transparent"
                )}
              />
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User profile at bottom */}
      <div className="mt-auto border-t border-slate-100 pt-4">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          {/* Avatar */}
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-indigo-500 text-sm font-bold text-white">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-semibold text-slate-800">{user.name}</p>
            <p className="truncate text-xs text-slate-400">{user.email}</p>
          </div>
          <motion.button
            onClick={() => signOut({ callbackUrl: "/login" })}
            whileTap={{ scale: 0.95 }}
            title="Sign out"
            className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            {/* Sign out icon */}
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </motion.button>
        </div>
      </div>
    </aside>
  );
}
