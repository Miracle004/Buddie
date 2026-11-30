/**
 * ExpenseForm — Modal form for creating and editing expenses
 *
 * Uses React Hook Form + Zod for validation.
 * Submits via Server Actions (createExpense or updateExpense).
 * Fires toast notifications on success or failure.
 */

"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { createExpense, updateExpense } from "@/lib/actions/expense.actions";
import { expenseSchema, type ExpenseInput } from "@/lib/validations/expense";
import { toast } from "@/components/ui/Toaster";
import { useRouter } from "next/navigation";

interface ExistingExpense {
  id: string;
  amount: number;
  note: string | null;
  date: string;
  categoryId: string;
}

interface ExpenseFormProps {
  onClose: () => void;
  categories?: { id: string; name: string; icon: string; color: string }[];
  initialData?: ExistingExpense | null;
}

export function ExpenseForm({ onClose, categories = [], initialData }: ExpenseFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEditing = Boolean(initialData);

  // Normalize initial date to YYYY-MM-DD string for HTML date input
  const defaultDateStr = initialData?.date
    ? new Date(initialData.date).toISOString().split("T")[0]
    : new Date().toISOString().split("T")[0];

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExpenseInput>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: initialData?.amount ?? undefined,
      categoryId: initialData?.categoryId ?? "",
      note: initialData?.note ?? "",
      date: new Date(defaultDateStr),
    },
  });

  const onSubmit = (data: ExpenseInput) => {
    startTransition(async () => {
      try {
        if (isEditing && initialData) {
          const res = await updateExpense(initialData.id, data);
          if (res.success) {
            toast.show("Expense updated! ✏️", "success");
            router.refresh();
            onClose();
          } else {
            toast.show(res.error ?? "Failed to update expense", "error");
          }
        } else {
          const res = await createExpense(data);
          if (res.success) {
            toast.show("Expense logged! 💸", "success");
            router.refresh();
            onClose();
          } else {
            toast.show(res.error ?? "Failed to log expense", "error");
          }
        }
      } catch (err) {
        toast.show("Something went wrong. Please try again.", "error");
      }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 sm:items-center"
    >
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl bg-white p-6 sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {isEditing ? "Edit Expense ✏️" : "Log Expense 💸"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:text-slate-600"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Amount */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Amount (₦)</label>
            <input
              {...register("amount", { valueAsNumber: true })}
              type="number"
              step="1"
              placeholder="0"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-2xl font-bold outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
            {errors.amount && (
              <p className="text-xs text-red-500">{errors.amount.message}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Category</label>
            <select
              {...register("categoryId")}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            >
              <option value="">Select category...</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="text-xs text-red-500">{errors.categoryId.message}</p>
            )}
          </div>

          {/* Date */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Date</label>
            <input
              {...register("date", { valueAsDate: true })}
              type="date"
              defaultValue={defaultDateStr}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          {/* Note */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">
              Note{" "}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              {...register("note")}
              type="text"
              placeholder="e.g. Uber to work"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <motion.button
            type="submit"
            disabled={isPending}
            whileTap={{ scale: 0.97 }}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 py-3.5 font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-70"
          >
            {isPending
              ? isEditing
                ? "Updating..."
                : "Logging..."
              : isEditing
              ? "Update Expense ✓"
              : "Log Expense ✓"}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}
