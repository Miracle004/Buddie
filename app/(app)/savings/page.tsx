/**
 * Savings Goals page — Server Component (SSR)
 */

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getSavingsGoals } from "@/lib/queries/savings";
import { GoalsList } from "@/components/savings/GoalsList";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Savings Goals" };
export const dynamic = "force-dynamic";

export default async function SavingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const goals = await getSavingsGoals(session.user.id);

  // Get the user's income for projection calculations
  const { prisma } = await import("@/lib/db");
  const { getMonthStart } = await import("@/lib/utils/finance");

  const budget = await prisma.budget.findUnique({
    where: {
      userId_month: {
        userId: session.user.id,
        month: getMonthStart(),
      },
    },
    select: { income: true },
  });

  const income = Number(budget?.income ?? 0);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">
        Savings Goals 🎯
      </h1>
      <GoalsList goals={goals} monthlyIncome={income} />
    </div>
  );
}
