/**
 * BudgetSettingsForm — set monthly income
 */

"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { upsertBudget } from "@/lib/actions/expense.actions";
import { budgetSchema, type BudgetInput } from "@/lib/validations/expense";
import { formatCurrency } from "@/lib/utils/finance";
import { toast } from "@/components/ui/Toaster";
import { useRouter } from "next/navigation";

interface BudgetSettingsFormProps {
  currentIncome: number | null;
  currentMonth: string;
}

export function BudgetSettingsForm({ currentIncome, currentMonth }: BudgetSettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const { register, handleSubmit, formState: { errors } } = useForm<BudgetInput>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      income: currentIncome ?? undefined,
      month: new Date(currentMonth),
    },
  });

  const onSubmit = (data: BudgetInput) => {
    startTransition(async () => {
      const result = await upsertBudget(data);
      if (result.success) {
        toast.show("Income budget saved! 💰", "success");
        router.refresh();
      } else {
        toast.show(result.error ?? "Failed to save budget", "error");
      }
    });
  };

  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100">
      <h2 className="mb-4 font-semibold text-slate-800">Monthly Income</h2>

      {currentIncome && (
        <p className="mb-4 text-sm text-slate-500">
          Current:{" "}
          <strong className="text-slate-800">{formatCurrency(currentIncome)}/month</strong>
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700">
            Monthly income (₦)
          </label>
          <input
            {...register("income", { valueAsNumber: true })}
            type="number"
            step="1000"
            placeholder="80000"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-lg font-bold outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
          />
          {errors.income && (
            <p className="text-xs text-red-500">{errors.income.message}</p>
          )}
        </div>

        <motion.button
          type="submit"
          disabled={isPending}
          whileTap={{ scale: 0.97 }}
          className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 py-3 font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-70"
        >
          {isPending ? "Saving..." : "Save income ✓"}
        </motion.button>
      </form>
    </div>
  );
}
