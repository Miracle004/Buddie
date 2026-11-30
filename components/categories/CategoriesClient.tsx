/**
 * CategoriesClient — grid of categories with create form
 */

"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { createCategory } from "@/lib/actions/category.actions";

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  userId: string | null;
}

interface CategoriesClientProps {
  categories: Category[];
  userId: string;
}

const COLOR_OPTIONS = [
  "#6366F1", "#F59E0B", "#10B981", "#EC4899",
  "#8B5CF6", "#EF4444", "#3B82F6", "#6B7280",
  "#F97316", "#14B8A6", "#84CC16", "#A855F7",
];

const ICON_OPTIONS = [
  "🚌", "🍔", "💡", "🎮", "🛍️", "💊", "📚", "📦",
  "✂️", "🏋️", "🎵", "☕", "🚿", "🐶", "💈", "🎨",
];

export function CategoriesClient({ categories, userId }: CategoriesClientProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("📦");
  const [color, setColor] = useState("#6366F1");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleCreate = () => {
    if (!name.trim()) { setError("Name is required"); return; }
    setError(null);
    startTransition(async () => {
      const result = await createCategory({ name: name.trim(), icon, color });
      if (result.success) {
        setName(""); setIcon("📦"); setColor("#6366F1");
        setShowForm(false);
        router.refresh();
      } else {
        setError(result.error ?? "Failed to create category");
      }
    });
  };

  const userCategories = categories.filter((c) => c.userId === userId);
  const defaultCategories = categories.filter((c) => c.userId === null);

  return (
    <div className="space-y-6">
      {/* ── User's custom categories ── */}
      {userCategories.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
            Your categories
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {userCategories.map((cat, i) => (
              <CategoryCard key={cat.id} cat={cat} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* ── Default categories ── */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">
          Default categories
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {defaultCategories.map((cat, i) => (
            <CategoryCard key={cat.id} cat={cat} index={i} isDefault />
          ))}
        </div>
      </section>

      {/* ── Create new ── */}
      <AnimatePresence>
        {showForm ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100 space-y-4">
              <h3 className="font-semibold text-slate-800">New category</h3>

              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
              )}

              {/* Icon picker */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {ICON_OPTIONS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setIcon(e)}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg transition ${
                        icon === e ? "bg-indigo-100 ring-2 ring-indigo-400" : "bg-slate-50 hover:bg-slate-100"
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color picker */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Color</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`h-8 w-8 rounded-full transition ${
                        color === c ? "ring-2 ring-offset-2 ring-slate-400 scale-110" : "hover:scale-105"
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Name */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-slate-700">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Haircut, Subscriptions..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition"
                />
              </div>

              {/* Preview */}
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-lg"
                  style={{ backgroundColor: `${color}20` }}
                >
                  {icon}
                </span>
                <span className="font-medium text-slate-700">{name || "Preview"}</span>
                <span
                  className="ml-auto h-3 w-3 rounded-full"
                  style={{ backgroundColor: color }}
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={isPending}
                  className="flex-1 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-400 py-2.5 text-sm font-semibold text-white hover:shadow-md transition disabled:opacity-70"
                >
                  {isPending ? "Creating..." : `Create ${icon}`}
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setShowForm(true)}
            className="w-full rounded-2xl border-2 border-dashed border-slate-200 py-4 text-sm font-semibold text-slate-500 hover:border-indigo-300 hover:text-indigo-500 hover:bg-indigo-50/50 transition-all"
          >
            + Create custom category
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

function CategoryCard({
  cat,
  index,
  isDefault = false,
}: {
  cat: Category;
  index: number;
  isDefault?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04 }}
      className="flex items-center gap-3 rounded-xl bg-white px-3 py-3 shadow-sm border border-slate-100"
    >
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg"
        style={{ backgroundColor: `${cat.color}20` }}
      >
        {cat.icon}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-800">{cat.name}</p>
        {isDefault && (
          <p className="text-xs text-slate-400">Default</p>
        )}
      </div>
    </motion.div>
  );
}
