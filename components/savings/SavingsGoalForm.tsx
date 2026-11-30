/**
 * SavingsGoalForm — Modal for creating/editing a savings goal
 *
 * Uses emoji picker for fun goal personalization.
 * Zod-validated, Server Action powered.
 */

"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { createSavingsGoal, updateSavingsGoal } from "@/lib/actions/savings.actions";
import { savingsGoalSchema, type SavingsGoalInput } from "@/lib/validations/savings";
import { type GoalWithProgress } from "@/lib/types";
import { formatCurrency } from "@/lib/utils/finance";
import { toast } from "@/components/ui/Toaster";

// Quick emoji picker for goal personalization
const GOAL_EMOJIS = [
  "🏠", "🚗", "✈️", "💻", "📱", "👟", "🎓", "💍",
  "🏋️", "📸", "🎸", "🛋️", "🌍", "🎮", "💎", "🎯",
];

interface SavingsGoalFormProps {
  onClose: () => void;
  monthlyIncome?: number;
  existingGoal?: GoalWithProgress; // if provided, we're editing
}

export function SavingsGoalForm({ onClose, monthlyIncome = 0, existingGoal }: SavingsGoalFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEditing = !!existingGoal;

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<SavingsGoalInput>({
    resolver: zodResolver(savingsGoalSchema),
    defaultValues: {
      name: existingGoal?.name ?? "",
      targetAmount: existingGoal?.targetAmount ?? undefined,
      emoji: existingGoal?.emoji ?? "🎯",
    },
  });

  const selectedEmoji = watch("emoji");
  const targetAmount = watch("targetAmount");

  // Live projection preview
  const monthsAt25Pct = monthlyIncome > 0 && targetAmount > 0
    ? Math.ceil(targetAmount / (monthlyIncome * 0.25))
    : null;

  const onSubmit = (data: SavingsGoalInput) => {
    startTransition(async () => {
      const result = isEditing
        ? await updateSavingsGoal(existingGoal.id, data)
        : await createSavingsGoal(data);

      if (result.success) {
        toast.show(isEditing ? "Goal updated! 🎯" : "Savings goal created! 🎯", "success");
        router.refresh();
        onClose();
      } else {
        toast.show(result.error ?? "Failed to save goal", "error");
      }
    });
  };

  return (
    // Backdrop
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
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {isEditing ? "Edit Goal" : "New Savings Goal"}
          </h2>
          <button onClick={onClose} className="rounded-full p-1 text-slate-400 hover:text-slate-600">✕</button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Emoji picker */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Pick an icon</label>
            <div className="flex flex-wrap gap-2">
              {GOAL_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setValue("emoji", emoji)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl transition-all ${
                    selectedEmoji === emoji
                      ? "bg-amber-100 ring-2 ring-amber-400 scale-110"
                      : "bg-slate-50 hover:bg-amber-50"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Goal name */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">What are you saving for?</label>
            <input
              {...register("name")}
              type="text"
              placeholder='e.g. "New laptop", "Trip to Paris"'
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>

          {/* Target amount */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Target amount (₦)</label>
            <input
              {...register("targetAmount", { valueAsNumber: true })}
              type="number"
              step="1000"
              placeholder="e.g. 200000"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-lg font-bold outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
            />
            {errors.targetAmount && <p className="text-xs text-red-500">{errors.targetAmount.message}</p>}
          </div>

          {/* Live projection preview */}
          {monthsAt25Pct && targetAmount > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="rounded-xl bg-indigo-50 px-4 py-3 border border-indigo-100"
            >
              <p className="text-sm text-indigo-700">
                💡 Saving <strong>25%</strong> of your income ({formatCurrency(monthlyIncome * 0.25)}/mo) →{" "}
                <strong>you&apos;ll reach this in {monthsAt25Pct} month{monthsAt25Pct === 1 ? "" : "s"}</strong>
              </p>
            </motion.div>
          )}

          <motion.button
            type="submit"
            disabled={isPending}
            whileTap={{ scale: 0.97 }}
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 py-3.5 font-semibold text-white shadow-sm transition-all hover:shadow-md disabled:opacity-70"
          >
            {isPending
              ? isEditing ? "Saving..." : "Creating goal..."
              : isEditing ? "Save changes" : `Create goal ${selectedEmoji}`}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}
