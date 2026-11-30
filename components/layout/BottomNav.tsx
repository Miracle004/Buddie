/**
 * Bottom navigation — mobile only
 *
 * Optimized for touch targets and compact mobile viewports (320px - 430px).
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/helpers";

const NAV_ITEMS = [
  { href: "/dashboard",  label: "Home",     icon: "📊" },
  { href: "/expenses",   label: "Expenses", icon: "📤" },
  { href: "/savings",    label: "Goals",    icon: "🎯" },
  { href: "/categories", label: "Tags",     icon: "🏷️" },
  { href: "/settings",   label: "Settings", icon: "⚙️" },
];

interface BottomNavProps {
  className?: string;
}

export function BottomNav({ className }: BottomNavProps) {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "fixed bottom-0 inset-x-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-md pb-safe shadow-[0_-4px_12px_rgba(0,0,0,0.03)]",
        className
      )}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center py-1 transition-all active:scale-95",
                isActive ? "text-amber-600 font-bold" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <span className="text-lg leading-none mb-1">{item.icon}</span>
              <span className="text-[10px] tracking-tight">{item.label}</span>
              {isActive && (
                <span className="mt-0.5 h-1 w-3 rounded-full bg-amber-500" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
