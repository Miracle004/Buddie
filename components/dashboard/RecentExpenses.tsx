/**
 * RecentExpenses — last 5 expenses shown on the dashboard
 */

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { type RecentExpense } from "@/lib/types";
import { formatCurrency, formatShortDate } from "@/lib/utils/finance";

interface RecentExpensesProps {
  expenses: RecentExpense[];
}

export function RecentExpenses({ expenses }: RecentExpensesProps) {
  if (expenses.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center shadow-sm border border-slate-100">
        <p className="text-4xl">🌟</p>
        <p className="mt-2 font-medium text-slate-700">No expenses yet this month!</p>
        <p className="text-sm text-slate-400">Hit the + button to log your first one.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white shadow-sm border border-slate-100">
      <div className="flex items-center justify-between p-5 pb-3">
        <h3 className="font-semibold text-slate-800">Recent Expenses</h3>
        <Link href="/expenses" className="text-sm font-medium text-amber-600 hover:underline">
          See all →
        </Link>
      </div>

      <ul className="divide-y divide-slate-50">
        {expenses.map((expense, i) => (
          <motion.li
            key={expense.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 px-5 py-3"
          >
            {/* Category icon */}
            <span
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl text-lg"
              style={{ backgroundColor: `${expense.categoryColor}20` }}
            >
              {expense.categoryIcon}
            </span>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium text-slate-800">
                {expense.note ?? expense.categoryName}
              </p>
              <p className="text-xs text-slate-400">
                {expense.categoryName} · {formatShortDate(expense.date)}
              </p>
            </div>

            {/* Amount */}
            <span className="font-semibold text-slate-800">
              -{formatCurrency(expense.amount)}
            </span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
