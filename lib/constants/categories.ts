/**
 * Default expense categories
 *
 * WHY: These are seeded into every new user's account on registration.
 * Color-coded and emoji-tagged so the UI is immediately usable and visually clear.
 */

export const DEFAULT_CATEGORIES = [
  { name: "Transport",     icon: "🚌", color: "#6366F1" }, // indigo
  { name: "Food & Drinks", icon: "🍔", color: "#F59E0B" }, // amber
  { name: "Utilities",     icon: "💡", color: "#10B981" }, // emerald
  { name: "Entertainment", icon: "🎮", color: "#EC4899" }, // pink
  { name: "Shopping",      icon: "🛍️", color: "#8B5CF6" }, // violet
  { name: "Health",        icon: "💊", color: "#EF4444" }, // red
  { name: "Education",     icon: "📚", color: "#3B82F6" }, // blue
  { name: "Misc",          icon: "📦", color: "#6B7280" }, // gray
] as const;

export type DefaultCategory = (typeof DEFAULT_CATEGORIES)[number];
