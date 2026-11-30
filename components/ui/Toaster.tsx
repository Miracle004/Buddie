/**
 * Toaster — global toast notification system
 *
 * WHY: We want non-intrusive status feedback (success/error) after mutations
 * without blocking the UI. A toast is the right UX pattern here.
 *
 * We build a minimal implementation to avoid an extra dependency.
 * In Phase 4 we can swap this for sonner or react-hot-toast if needed.
 */

"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils/helpers";

export type Toast = {
  id: string;
  message: string;
  type: "success" | "error" | "info";
};

// Simple event-based toast system — components call `toast.show()` anywhere
class ToastManager {
  private listeners: ((toast: Toast) => void)[] = [];

  show(message: string, type: Toast["type"] = "success") {
    const id = Math.random().toString(36).slice(2);
    this.listeners.forEach((fn) => fn({ id, message, type }));
  }

  subscribe(fn: (toast: Toast) => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }
}

export const toast = new ToastManager();

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    return toast.subscribe((t) => {
      setToasts((prev) => [...prev, t]);
      // Auto-dismiss after 4 seconds
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== t.id));
      }, 4000);
    });
  }, []);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-24 left-4 right-4 sm:left-auto sm:right-6 z-50 flex flex-col items-center sm:items-end gap-2 md:bottom-8 pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={cn(
              "pointer-events-auto max-w-sm w-full sm:w-auto rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl",
              t.type === "success" && "bg-emerald-600 text-white shadow-emerald-200",
              t.type === "error"   && "bg-rose-600 text-white shadow-rose-200",
              t.type === "info"    && "bg-indigo-600 text-white shadow-indigo-200"
            )}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
