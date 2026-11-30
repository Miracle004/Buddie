/**
 * ExpenseList — paginated, filterable list of expenses
 *
 * Supports soft-deletion and pre-populated editing modals.
 */

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { deleteExpense } from "@/lib/actions/expense.actions";
import { formatCurrency, formatShortDate } from "@/lib/utils/finance";
import { toast } from "@/components/ui/Toaster";
import { ExpenseForm } from "./ExpenseForm";

interface Expense {
  id: string;
  amount: number;
  note: string | null;
  date: string;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
}

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface ExpenseListProps {
  expenses: Expense[];
  categories: Category[];
  currentMonth: string;
}

export function ExpenseList({ expenses, categories, currentMonth }: ExpenseListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const handleDelete = (id: string) => {
    setDeletingId(id);
    startTransition(async () => {
      const res = await deleteExpense(id);
      if (res.success) {
        toast.show("Expense removed 🗑️", "info");
        router.refresh();
      } else {
        toast.show(res.error ?? "Failed to delete expense", "error");
      }
      setDeletingId(null);
    });
  };

  if (expenses.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center gap-3 text-center">
        <span className="text-5xl">🎉</span>
        <p className="font-semibold text-slate-700">No expenses recorded for this month!</p>
        <p className="text-sm text-slate-400">
          Use the + button to log an expense.
        </p>
      </div>
    );
  }

  return (
    <>
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {expenses.map((expense) => (
            <motion.li
              key={expense.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden rounded-xl bg-white shadow-sm border border-slate-100"
            >
              <div className="flex items-center gap-3 p-4">
                {/* Icon */}
                <span
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-xl"
                  style={{ backgroundColor: `${expense.categoryColor}20` }}
                >
                  {expense.categoryIcon}
                </span>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="truncate font-medium text-slate-800">
                    {expense.note ?? expense.categoryName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {expense.categoryName} · {formatShortDate(expense.date)}
                  </p>
                </div>

                {/* Amount + actions */}
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800">
                    -{formatCurrency(expense.amount)}
                  </span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEditingExpense(expense)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition"
                      aria-label="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      disabled={deletingId === expense.id || isPending}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition disabled:opacity-50"
                      aria-label="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {/* Edit modal */}
      <AnimatePresence>
        {editingExpense && (
          <ExpenseForm
            initialData={editingExpense}
            onClose={() => setEditingExpense(null)}
            categories={categories}
          />
        )}
      </AnimatePresence>
    </>
  );
}
