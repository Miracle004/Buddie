/**
 * ContributionModal — log a savings contribution for a specific goal
 */

"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { logContribution } from "@/lib/actions/savings.actions";
import { savingsContributionSchema, type SavingsContributionInput } from "@/lib/validations/savings";
import { type GoalWithProgress } from "@/lib/types";
import { formatCurrency } from "@/lib/utils/finance";
import { toast } from "@/components/ui/Toaster";

interface ContributionModalProps {
  goal: GoalWithProgress;
  onClose: () => void;
  monthlyIncome?: number;
  onGoalCompleted?: (goal: GoalWithProgress) => void;
}

const QUICK_PERCENTAGES = [10, 15, 20, 25, 30];

export function ContributionModal({
  goal,
  onClose,
  monthlyIncome = 0,
  onGoalCompleted,
}: ContributionModalProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<SavingsContributionInput>({
    resolver: zodResolver(savingsContributionSchema),
    defaultValues: {
      goalId: goal.id,
      month: new Date(),
      amount: monthlyIncome > 0 ? Math.round(monthlyIncome * 0.25) : undefined,
    },
  });

  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);

  const onSubmit = (data: SavingsContributionInput) => {
    startTransition(async () => {
      const result = await logContribution(data);
      if (result.success) {
        toast.show("Contribution recorded! 🏦", "success");
        router.refresh();
        onClose();

        if (result.completed && onGoalCompleted) {
          onGoalCompleted(goal);
        }
      } else {
        toast.show(result.error ?? "Failed to log contribution", "error");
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
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Log contribution</h2>
            <p className="text-sm text-slate-500">
              {goal.emoji} {goal.name} · {formatCurrency(remaining)} left
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-1 text-slate-400 hover:text-slate-600">✕</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Quick pick */}
          {monthlyIncome > 0 && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Quick pick (% of income)</label>
              <div className="flex gap-2 flex-wrap">
                {QUICK_PERCENTAGES.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setValue("amount", Math.round(monthlyIncome * pct / 100))}
                    className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700 hover:bg-amber-100 transition"
                  >
                    {pct}% · {formatCurrency(Math.round(monthlyIncome * pct / 100))}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Amount (₦)</label>
            <input
              {...register("amount", { valueAsNumber: true })}
              type="number"
              step="100"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-2xl font-bold outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
            {errors.amount && <p className="text-xs text-red-500">{errors.amount.message}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Month</label>
            <input
              {...register("month", { valueAsDate: true })}
              type="month"
              defaultValue={new Date().toISOString().slice(0, 7)}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <motion.button
            type="submit"
            disabled={isPending}
            whileTap={{ scale: 0.97 }}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 py-3.5 font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-70"
          >
            {isPending ? "Logging..." : "Log contribution 🏦"}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}
