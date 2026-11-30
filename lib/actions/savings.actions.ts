/**
 * Server Actions — Savings mutations
 */

"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  savingsGoalSchema,
  savingsContributionSchema,
} from "@/lib/validations/savings";
import { revalidatePath } from "next/cache";
import { getMonthStart } from "@/lib/utils/finance";

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");
  return session.user.id;
}

// ─── Goals ────────────────────────────────────────────────────────────────────

export async function createSavingsGoal(rawData: unknown) {
  try {
    const userId = await requireUser();
    const data = savingsGoalSchema.parse(rawData);

    // Set new goal's priority to be last in the list
    const count = await prisma.savingsGoal.count({
      where: { userId, deletedAt: null },
    });

    const goal = await prisma.savingsGoal.create({
      data: {
        userId,
        name: data.name,
        targetAmount: data.targetAmount,
        emoji: data.emoji,
        priority: count, // append to end
      },
    });

    revalidatePath("/savings");
    return { success: true, id: goal.id };
  } catch (error) {
    console.error("[createSavingsGoal]", error);
    return { success: false, error: "Failed to create goal" };
  }
}

export async function updateSavingsGoal(id: string, rawData: unknown) {
  try {
    const userId = await requireUser();
    const data = savingsGoalSchema.parse(rawData);

    await prisma.savingsGoal.update({
      where: { id, userId, deletedAt: null },
      data: {
        name: data.name,
        targetAmount: data.targetAmount,
        emoji: data.emoji,
      },
    });

    revalidatePath("/savings");
    return { success: true };
  } catch (error) {
    console.error("[updateSavingsGoal]", error);
    return { success: false, error: "Failed to update goal" };
  }
}

export async function deleteSavingsGoal(id: string) {
  try {
    const userId = await requireUser();

    await prisma.savingsGoal.update({
      where: { id, userId },
      data: { deletedAt: new Date() },
    });

    revalidatePath("/savings");
    return { success: true };
  } catch (error) {
    console.error("[deleteSavingsGoal]", error);
    return { success: false, error: "Failed to delete goal" };
  }
}

// ─── Contributions ────────────────────────────────────────────────────────────

/**
 * Log a monthly savings contribution towards a goal
 *
 * WHY upsert by (goalId, month): One contribution record per goal per month.
 * Re-logging overwrites the previous amount for that month.
 */
export async function logContribution(rawData: unknown) {
  try {
    const userId = await requireUser();
    const data = savingsContributionSchema.parse(rawData);
    const month = getMonthStart(data.month);

    // Verify goal belongs to user
    const goal = await prisma.savingsGoal.findFirst({
      where: { id: data.goalId, userId, deletedAt: null },
      select: { id: true, targetAmount: true },
    });
    if (!goal) return { success: false, error: "Goal not found" };

    // Upsert: one contribution record per goal per month
    await prisma.savingsContribution.upsert({
      where: {
        // WHY: We need a unique constraint on (goalId, month) in the DB.
        // This relies on a compound unique we'll add to the schema.
        goalId_month: { goalId: data.goalId, month },
      },
      update: { amount: data.amount },
      create: {
        goalId: data.goalId,
        userId,
        amount: data.amount,
        month,
      },
    });

    // Check if goal is now complete
    const totalSaved = await prisma.savingsContribution.aggregate({
      where: { goalId: data.goalId },
      _sum: { amount: true },
    });

    const saved = Number(totalSaved._sum.amount ?? 0);
    const isComplete = saved >= Number(goal.targetAmount);

    if (isComplete) {
      await prisma.savingsGoal.update({
        where: { id: data.goalId },
        data: { completedAt: new Date() },
      });
    }

    revalidatePath("/savings");
    revalidatePath("/dashboard");

    return { success: true, completed: isComplete };
  } catch (error) {
    console.error("[logContribution]", error);
    return { success: false, error: "Failed to log contribution" };
  }
}
