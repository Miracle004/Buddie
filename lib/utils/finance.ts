/**
 * Utility functions for formatting currency, dates, and calculations
 *
 * WHY centralize formatting:
 * - Consistent display across the entire app
 * - Single place to change currency symbol/locale
 * - Testable in isolation
 */

// ─── Currency ─────────────────────────────────────────────────────────────────

/**
 * Format a number as Nigerian Naira
 * WHY: Intl.NumberFormat is the browser-native, locale-aware formatter.
 * It handles thousands separators and decimal places correctly.
 */
export function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Format a number as a compact currency (e.g. ₦80,000 → ₦80k)
 * WHY: Used in space-constrained UI like cards and mobile views
 */
export function formatCurrencyCompact(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (num >= 1_000_000) return `₦${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `₦${(num / 1_000).toFixed(0)}k`;
  return `₦${num}`;
}

// ─── Dates ────────────────────────────────────────────────────────────────────

/**
 * Safely parse a YYYY-MM or YYYY-MM-DD string into year and month (0-11)
 * without timezone conversion artifacts.
 */
export function parseYearMonth(str?: string | null): { year: number; month: number } {
  if (!str) {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }
  const parts = str.split("-");
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1; // 0-indexed month
  if (isNaN(year) || isNaN(month) || month < 0 || month > 11) {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }
  return { year, month };
}

/**
 * Format year and 0-indexed month into "YYYY-MM" string
 */
export function formatYearMonth(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

/**
 * Get the first day of a given month as a Date object
 * WHY: Our DB stores months as the first day of the month for consistent querying
 */
export function getMonthStart(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/**
 * Get the last day of a given month
 */
export function getMonthEnd(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

/**
 * Format a date to "November 2026" style
 */
export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

/**
 * Format a date to "Nov 19" style (short)
 */
export function formatShortDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Get today's date at midnight (normalized — no time component)
 * WHY: Prevents timezone edge cases when comparing dates
 */
export function today(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// ─── Financial Calculations ───────────────────────────────────────────────────

/**
 * Calculate how many months to reach a savings goal
 *
 * @param targetAmount   - The goal total (e.g. 200000)
 * @param monthlyIncome  - User's monthly income (e.g. 80000)
 * @param savingsPercent - Percentage of income to save (e.g. 25 for 25%)
 * @param alreadySaved   - Amount already contributed
 * @returns months needed, or Infinity if the monthly contribution is 0
 */
export function calculateMonthsToGoal(
  targetAmount: number,
  monthlyIncome: number,
  savingsPercent: number,
  alreadySaved = 0
): number {
  const monthlyContribution = (monthlyIncome * savingsPercent) / 100;
  if (monthlyContribution <= 0) return Infinity;

  const remaining = targetAmount - alreadySaved;
  if (remaining <= 0) return 0;

  return Math.ceil(remaining / monthlyContribution);
}

/**
 * Calculate a "budget health score" from 0–100
 *
 * Scoring logic:
 * - Start at 100
 * - Deduct points for overspending relative to income
 * - Deduct points for zero savings rate
 * WHY: A single score is easier to communicate than raw numbers.
 * Buddie's mood is derived from this score.
 */
export function calculateHealthScore({
  income,
  totalSpent,
  totalSaved,
}: {
  income: number;
  totalSpent: number;
  totalSaved: number;
}): number {
  if (income <= 0) return 50;

  const spendRatio = totalSpent / income; // 0.8 = spent 80% of income
  const saveRatio = totalSaved / income; // 0.2 = saved 20% of income

  let score = 100;

  // Overspending penalty: each 10% over budget = -15 points
  if (spendRatio > 1) {
    score -= Math.min(50, (spendRatio - 1) * 150);
  } else if (spendRatio > 0.9) {
    score -= (spendRatio - 0.9) * 100;
  }

  // Savings bonus/penalty
  if (saveRatio >= 0.2) {
    score = Math.min(100, score + 5); // bonus for saving 20%+
  } else if (saveRatio === 0) {
    score -= 10; // penalty for no savings at all
  }

  return Math.max(0, Math.round(score));
}

/**
 * Map a health score (0–100) to a Buddie mood
 * WHY: The mascot's emotion should directly reflect financial health
 */
export function scoreToMood(
  score: number
): "thriving" | "happy" | "neutral" | "worried" | "stressed" {
  if (score >= 85) return "thriving";
  if (score >= 65) return "happy";
  if (score >= 45) return "neutral";
  if (score >= 25) return "worried";
  return "stressed";
}
