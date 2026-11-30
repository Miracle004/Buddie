/**
 * Expenses page — Server Component (SSR)
 */

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { parseYearMonth } from "@/lib/utils/finance";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { MonthNavigator } from "@/components/ui/MonthNavigator";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Expenses" };
export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ month?: string }>;
}

export default async function ExpensesPage({ searchParams }: PageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const params = await searchParams;
  const { year, month } = parseYearMonth(params.month);
  const monthStart = new Date(year, month, 1, 0, 0, 0, 0);
  const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999);

  const [expenses, categories] = await Promise.all([
    prisma.expense.findMany({
      where: {
        userId: session.user.id,
        date: { gte: monthStart, lte: monthEnd },
        deletedAt: null,
      },
      orderBy: { date: "desc" },
      include: {
        category: { select: { name: true, icon: true, color: true } },
      },
    }),

    prisma.category.findMany({
      where: {
        OR: [
          { userId: session.user.id },
          { userId: null }, // system defaults
        ],
      },
      select: { id: true, name: true, icon: true, color: true },
      orderBy: { name: "asc" },
    }),
  ]);

  // Serialize: Prisma returns Decimal objects — convert to numbers for client props
  const serializedExpenses = expenses.map((e) => ({
    id: e.id,
    amount: Number(e.amount),
    note: e.note,
    date: e.date.toISOString(),
    categoryId: e.categoryId,
    categoryName: e.category.name,
    categoryIcon: e.category.icon,
    categoryColor: e.category.color,
  }));

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-8 space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Expenses 📤</h1>
      </div>

      <MonthNavigator year={year} month={month} />

      <ExpenseList
        expenses={serializedExpenses}
        categories={categories}
        currentMonth={monthStart.toISOString()}
      />
    </div>
  );
}
