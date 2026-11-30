/**
 * Shared TypeScript types
 *
 * WHY centralize types: Prevents duplication and drift between
 * components, server actions, and API responses.
 */

// ─── Mascot ───────────────────────────────────────────────────────────────────

export type BuddieMood = "thriving" | "happy" | "neutral" | "worried" | "stressed";

// ─── API Response Wrapper ─────────────────────────────────────────────────────

/**
 * WHY: Consistent response shape across all Server Actions and API routes.
 * Client components always know what shape to expect.
 */
export type ActionResult<T = void> =
  | { success: true; data?: T }
  | { success: false; error: string };

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardData {
  income: number;
  totalSpent: number;
  totalSaved: number;
  healthScore: number;
  mood: BuddieMood;
  daysLeft: number;
  projectedRunout: number | null; // days from now, or null if on track
  categoryBreakdown: CategoryBreakdown[];
  recentExpenses: RecentExpense[];
}

export interface CategoryBreakdown {
  categoryId: string;
  categoryName: string;
  icon: string;
  color: string;
  total: number;
  percentage: number;
}

export interface RecentExpense {
  id: string;
  amount: number;
  note: string | null;
  date: Date;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
}

// ─── Savings ──────────────────────────────────────────────────────────────────

export interface GoalWithProgress {
  id: string;
  name: string;
  emoji: string | null;
  targetAmount: number;
  savedAmount: number;
  progressPercent: number;
  completedAt: Date | null;
  priority: number;
}
