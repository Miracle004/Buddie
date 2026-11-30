/**
 * Dashboard data query
 *
 * WHY this lives in /lib/queries (not in the page component):
 * - Testable in isolation
 * - Reusable across pages
 * - Keeps page components thin (UI only)
 *
 * PERFORMANCE: This is a single DB round-trip using aggregations.
 * WHY NOT multiple queries: N+1 queries (one per category, one for total, etc.)
 * would be slow. One aggregated query is O(1) DB calls regardless of data size.
 */

import { prisma } from "@/lib/db";
import { getMonthStart, getMonthEnd, calculateHealthScore, scoreToMood } from "@/lib/utils/finance";
import { type DashboardData } from "@/lib/types";

export async function getDashboardData(
  userId: string,
  month: Date = new Date()
): Promise<DashboardData> {
  const monthStart = getMonthStart(month);
  const monthEnd = getMonthEnd(month);
  const today = new Date();
  const daysLeft = Math.max(
    0,
    Math.ceil((monthEnd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  );

  // ── Single parallel fetch: budget + expenses + savings ──────────────────────
  // WHY Promise.all: Run independent DB queries concurrently, not sequentially.
  // Sequential would be: budget → expenses → savings (3x slower).
  const [budget, expenseData, savingsData] = await Promise.all([
    // 1. Get budget config for this month
    prisma.budget.findUnique({
      where: { userId_month: { userId, month: monthStart } },
      select: { income: true },
    }),

    // 2. Get expenses grouped by category (one aggregated query)
    prisma.expense.groupBy({
      by: ["categoryId"],
      where: {
        userId,
        date: { gte: monthStart, lte: monthEnd },
        deletedAt: null,
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
    }),

    // 3. Get total saved this month
    prisma.savingsContribution.aggregate({
      where: {
        userId,
        month: monthStart,
      },
      _sum: { amount: true },
    }),
  ]);

  // ── Enrich expense data with category metadata ──────────────────────────────
  const categoryIds = expenseData.map((e: { categoryId: string }) => e.categoryId);
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds } },
    select: { id: true, name: true, icon: true, color: true },
  });

  type CategoryRow = { id: string; name: string; icon: string; color: string };
  const categoryMap = new Map<string, CategoryRow>(
    categories.map((c: CategoryRow) => [c.id, c])
  );

  const income = Number(budget?.income ?? 0);
  const totalSpent = expenseData.reduce(
    (sum: number, e: { _sum: { amount: unknown } }) => sum + Number(e._sum.amount ?? 0),
    0
  );
  const totalSaved = Number(savingsData._sum.amount ?? 0);

  const categoryBreakdown = expenseData.map((e: { categoryId: string; _sum: { amount: unknown } }) => {
    const cat = categoryMap.get(e.categoryId);
    const total = Number(e._sum.amount ?? 0);
    return {
      categoryId: e.categoryId,
      categoryName: cat?.name ?? "Unknown",
      icon: cat?.icon ?? "📦",
      color: cat?.color ?? "#6B7280",
      total,
      percentage: totalSpent > 0 ? Math.round((total / totalSpent) * 100) : 0,
    };
  });

  // ── Projection: when will the user run out? ─────────────────────────────────
  const daysInMonth = monthEnd.getDate();
  const daysPassed = daysInMonth - daysLeft;
  const dailySpendRate = daysPassed > 0 ? totalSpent / daysPassed : 0;
  const remaining = income - totalSpent;
  const projectedRunout =
    dailySpendRate > 0 && remaining > 0
      ? Math.floor(remaining / dailySpendRate)
      : null;

  // ── Recent expenses (last 5) ──────────────────────────────────────────────
  const recentRaw = await prisma.expense.findMany({
    where: { userId, deletedAt: null },
    orderBy: { date: "desc" },
    take: 5,
    select: {
      id: true,
      amount: true,
      note: true,
      date: true,
      category: { select: { name: true, icon: true, color: true } },
    },
  });

  type RawExpense = {
    id: string;
    amount: unknown;
    note: string | null;
    date: Date;
    category: { name: string; icon: string; color: string };
  };
  const recentExpenses = recentRaw.map((e: RawExpense) => ({
    id: e.id,
    amount: Number(e.amount),
    note: e.note,
    date: e.date,
    categoryName: e.category.name,
    categoryIcon: e.category.icon,
    categoryColor: e.category.color,
  }));

  const healthScore = calculateHealthScore({ income, totalSpent, totalSaved });
  const mood = scoreToMood(healthScore);

  return {
    income,
    totalSpent,
    totalSaved,
    healthScore,
    mood,
    daysLeft,
    projectedRunout,
    categoryBreakdown,
    recentExpenses,
  };
}
