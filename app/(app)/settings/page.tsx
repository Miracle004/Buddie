/**
 * Settings page — configure monthly income & run system diagnostics
 */

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getMonthStart } from "@/lib/utils/finance";
import { BudgetSettingsForm } from "@/components/settings/BudgetSettingsForm";
import { SystemDiagnosticsCard } from "@/components/settings/SystemDiagnosticsCard";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const budget = await prisma.budget.findUnique({
    where: {
      userId_month: {
        userId: session.user.id,
        month: getMonthStart(),
      },
    },
    select: { income: true },
  });

  return (
    <div className="mx-auto max-w-xl px-4 py-6 sm:py-8 space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Settings ⚙️</h1>

      {/* Income Configuration */}
      <BudgetSettingsForm
        currentIncome={budget ? Number(budget.income) : null}
        currentMonth={getMonthStart().toISOString()}
      />

      {/* System & Next.js Feature Diagnostics */}
      <SystemDiagnosticsCard />
    </div>
  );
}
