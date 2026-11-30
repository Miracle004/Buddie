/**
 * Savings queries — data fetching for savings goals
 */

import { prisma } from "@/lib/db";
import { type GoalWithProgress } from "@/lib/types";

/**
 * Get all savings goals with their computed progress
 *
 * WHY computed at query time vs stored: Storing `savedAmount` as a column
 * risks getting out of sync with the contributions table. Computing from
 * the source of truth (contributions) is always accurate.
 */
export async function getSavingsGoals(userId: string): Promise<GoalWithProgress[]> {
  const goals = await prisma.savingsGoal.findMany({
    where: { userId, deletedAt: null },
    orderBy: [{ completedAt: "asc" }, { priority: "asc" }],
    include: {
      contributions: {
        select: { amount: true },
      },
    },
  });

  return goals.map((goal) => {
    const savedAmount = goal.contributions.reduce(
      (sum: number, c: { amount: unknown }) => sum + Number(c.amount),
      0
    );
    const targetAmount = Number(goal.targetAmount);
    const progressPercent = targetAmount > 0
      ? Math.min(100, Math.round((savedAmount / targetAmount) * 100))
      : 0;

    return {
      id: goal.id,
      name: goal.name,
      emoji: goal.emoji,
      targetAmount,
      savedAmount,
      progressPercent,
      completedAt: goal.completedAt,
      priority: goal.priority,
    };
  });
}
