/**
 * Server Actions — Expense mutations
 *
 * WHY Server Actions:
 * - Run on the server — no API endpoint to build or secure separately
 * - Type-safe end-to-end (TypeScript knows the return types)
 * - Built-in CSRF protection from Next.js
 * - Called directly from Client Components like regular async functions
 * - After mutation, `revalidatePath` purges the relevant cache so the UI
 *   reflects the new state without a manual refresh
 */

"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { expenseSchema, budgetSchema } from "@/lib/validations/expense";
import { revalidatePath } from "next/cache";
import { getMonthStart } from "@/lib/utils/finance";

// ─── Helper: get authenticated user or throw ──────────────────────────────────

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return session.user.id;
}

// ─── Expense Actions ──────────────────────────────────────────────────────────

/**
 * Log a new expense
 * Returns { success: true, id } or { success: false, error: string }
 */
export async function createExpense(rawData: unknown) {
  try {
    const userId = await requireUser();

    // Validate at the server boundary — never trust client input
    const data = expenseSchema.parse(rawData);

    const expense = await prisma.expense.create({
      data: {
        userId,
        categoryId: data.categoryId,
        amount: data.amount,
        note: data.note,
        date: data.date,
      },
    });

    // WHY revalidatePath: Invalidates Next.js's cache for these pages so the
    // updated data is fetched fresh on the next render
    revalidatePath("/dashboard");
    revalidatePath("/expenses");

    return { success: true, id: expense.id };
  } catch (error) {
    console.error("[createExpense]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to log expense",
    };
  }
}

/**
 * Update an existing expense (user can only edit their own)
 */
export async function updateExpense(id: string, rawData: unknown) {
  try {
    const userId = await requireUser();
    const data = expenseSchema.parse(rawData);

    // WHY: We filter by userId to enforce data isolation —
    // users cannot edit another user's expense even with a valid ID
    await prisma.expense.update({
      where: { id, userId, deletedAt: null },
      data: {
        categoryId: data.categoryId,
        amount: data.amount,
        note: data.note,
        date: data.date,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/expenses");

    return { success: true };
  } catch (error) {
    console.error("[updateExpense]", error);
    return { success: false, error: "Failed to update expense" };
  }
}

/**
 * Soft-delete an expense
 *
 * WHY soft delete: Financial records should not be hard-deleted.
 * Soft delete preserves the audit trail and allows for future "undo" features.
 */
export async function deleteExpense(id: string) {
  try {
    const userId = await requireUser();

    await prisma.expense.update({
      where: { id, userId, deletedAt: null },
      data: { deletedAt: new Date() },
    });

    revalidatePath("/dashboard");
    revalidatePath("/expenses");

    return { success: true };
  } catch (error) {
    console.error("[deleteExpense]", error);
    return { success: false, error: "Failed to delete expense" };
  }
}

// ─── Budget Actions ───────────────────────────────────────────────────────────

/**
 * Set or update the monthly budget (income config)
 *
 * WHY upsert: If the user already set a budget for this month, update it.
 * If not, create it. One operation, no race conditions.
 */
export async function upsertBudget(rawData: unknown) {
  try {
    const userId = await requireUser();
    const data = budgetSchema.parse(rawData);

    const monthStart = getMonthStart(data.month);

    await prisma.budget.upsert({
      where: { userId_month: { userId, month: monthStart } },
      update: { income: data.income },
      create: { userId, month: monthStart, income: data.income },
    });

    revalidatePath("/dashboard");
    revalidatePath("/settings");

    return { success: true };
  } catch (error) {
    console.error("[upsertBudget]", error);
    return { success: false, error: "Failed to save budget" };
  }
}
