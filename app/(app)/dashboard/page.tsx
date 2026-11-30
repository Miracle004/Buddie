/**
 * Dashboard page — Server Component (SSR)
 *
 * The hub of the app. Shows the user's financial snapshot at a glance:
 * - Buddie's mood (tied to health score)
 * - Income / spent / saved cards
 * - Budget health ring
 * - Spending breakdown chart
 * - Recent expenses
 * - Quick nudge if no income is set yet
 */

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getDashboardData } from "@/lib/queries/dashboard";
import { Buddie } from "@/components/mascot/Buddie";
import { BuddieSpeech } from "@/components/mascot/BuddieSpeech";
import { BudgetSummaryCard } from "@/components/dashboard/BudgetSummaryCard";
import { SpendingChart } from "@/components/dashboard/SpendingChart";
import { RecentExpenses } from "@/components/dashboard/RecentExpenses";
import { HealthScoreRing } from "@/components/dashboard/HealthScoreRing";
import { ProjectionCard } from "@/components/dashboard/ProjectionCard";
import { MonthNavigator } from "@/components/ui/MonthNavigator";
import { parseYearMonth } from "@/lib/utils/finance";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

interface DashboardPageProps {
  searchParams: Promise<{ month?: string }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const params = await searchParams;
  const { year, month } = parseYearMonth(params.month);
  const currentMonthStart = new Date(year, month, 1, 0, 0, 0, 0);

  const data = await getDashboardData(session.user.id, currentMonthStart);
  const firstName = session.user.name?.split(" ")[0] ?? "there";

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8 space-y-4 sm:space-y-5">

      {/* ── Greeting + Buddie ── */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Hey, {firstName}! 👋
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm">Here is your financial pulse</p>
        </div>

        <div className="flex items-center sm:flex-col gap-3 sm:gap-2 self-end sm:self-auto">
          <BuddieSpeech mood={data.mood} />
          <Buddie mood={data.mood} size={64} className="sm:w-[76px] sm:h-[76px]" />
        </div>
      </div>

      {/* ── Month Selector ── */}
      <MonthNavigator year={year} month={month} />

      {/* ── No income set nudge ── */}
      {data.income === 0 && (
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-800 hover:bg-amber-100 transition"
        >
          <span className="text-xl">💡</span>
          <span className="flex-1">
            <strong>Set your monthly income</strong> to unlock budget health, projections, and savings calculations.
          </span>
          <span className="shrink-0 font-semibold text-amber-700">Set it →</span>
        </Link>
      )}

      {/* ── Summary cards ── */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-3">
        <BudgetSummaryCard
          label="Income"
          amount={data.income}
          icon="💰"
          variant="income"
        />
        <BudgetSummaryCard
          label="Spent"
          amount={data.totalSpent}
          icon="📤"
          variant="spent"
          percentage={data.income > 0 ? (data.totalSpent / data.income) * 100 : 0}
        />
        <BudgetSummaryCard
          label="Saved"
          amount={data.totalSaved}
          icon="🏦"
          variant="saved"
          percentage={data.income > 0 ? (data.totalSaved / data.income) * 100 : 0}
        />
      </div>

      {/* ── Health score + Projection ── */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2">
        <HealthScoreRing score={data.healthScore} mood={data.mood} />
        <ProjectionCard
          daysLeft={data.daysLeft}
          projectedRunout={data.projectedRunout}
          income={data.income}
          totalSpent={data.totalSpent}
        />
      </div>

      {/* ── Spending breakdown chart ── */}
      {data.categoryBreakdown.length > 0 && (
        <SpendingChart data={data.categoryBreakdown} />
      )}

      {/* ── Recent expenses ── */}
      <RecentExpenses expenses={data.recentExpenses} />
    </div>
  );
}
