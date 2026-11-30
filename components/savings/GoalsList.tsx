/**
 * GoalsList — savings goals with progress, projection, full CRUD,
 * and Goal Completion Celebration!
 */

"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { type GoalWithProgress } from "@/lib/types";
import { formatCurrency, calculateMonthsToGoal } from "@/lib/utils/finance";
import { deleteSavingsGoal } from "@/lib/actions/savings.actions";
import { toast } from "@/components/ui/Toaster";
import { cn } from "@/lib/utils/helpers";
import { SavingsGoalForm } from "./SavingsGoalForm";
import { ContributionModal } from "./ContributionModal";
import { GoalCelebrationModal } from "./GoalCelebrationModal";

interface GoalsListProps {
  goals: GoalWithProgress[];
  monthlyIncome: number;
}

const SAVINGS_PERCENTAGES = [10, 15, 20, 25, 30];

export function GoalsList({ goals, monthlyIncome }: GoalsListProps) {
  const router = useRouter();
  const [selectedPercent, setSelectedPercent] = useState(25);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalWithProgress | null>(null);
  const [contributingGoal, setContributingGoal] = useState<GoalWithProgress | null>(null);
  const [celebratingGoal, setCelebratingGoal] = useState<GoalWithProgress | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const monthlyContribution = (monthlyIncome * selectedPercent) / 100;

  const handleDelete = (id: string) => {
    if (!confirm("Delete this goal? This cannot be undone.")) return;
    setDeletingId(id);
    startTransition(async () => {
      const res = await deleteSavingsGoal(id);
      if (res.success) {
        toast.show("Goal removed 🗑️", "info");
        router.refresh();
      } else {
        toast.show(res.error ?? "Failed to delete goal", "error");
      }
      setDeletingId(null);
    });
  };

  return (
    <>
      <div className="space-y-4">
        {/* ── Projection calculator ── */}
        {monthlyIncome > 0 && (
          <div className="rounded-2xl bg-amber-50 p-4 border border-amber-100">
            <p className="mb-2 text-sm font-medium text-amber-800">
              💡 Saving <strong>{selectedPercent}%</strong> of income ={" "}
              <strong>{formatCurrency(monthlyContribution)}/month</strong>
            </p>
            <div className="flex gap-2 flex-wrap">
              {SAVINGS_PERCENTAGES.map((pct) => (
                <button
                  key={pct}
                  onClick={() => setSelectedPercent(pct)}
                  className={cn(
                    "rounded-full px-3 py-1 text-sm font-medium transition",
                    selectedPercent === pct
                      ? "bg-amber-500 text-white shadow-sm"
                      : "bg-white text-amber-700 hover:bg-amber-100"
                  )}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Empty state ── */}
        {goals.length === 0 && (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm border border-slate-100">
            <span className="text-5xl">🎯</span>
            <p className="mt-3 font-semibold text-slate-700">No goals yet!</p>
            <p className="text-sm text-slate-400 mb-4">
              What are you working towards? Create your first goal.
            </p>
          </div>
        )}

        {/* ── Goals list ── */}
        <ul className="space-y-3">
          <AnimatePresence initial={false}>
            {goals.map((goal, i) => {
              const monthsNeeded = calculateMonthsToGoal(
                goal.targetAmount,
                monthlyIncome,
                selectedPercent,
                goal.savedAmount
              );
              const isComplete = goal.completedAt !== null;

              return (
                <motion.li
                  key={goal.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className={cn(
                    "rounded-2xl bg-white p-5 shadow-sm border",
                    isComplete ? "border-green-200 bg-green-50/50" : "border-slate-100"
                  )}
                >
                  {/* ── Header ── */}
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-2xl">{goal.emoji ?? "🎯"}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-slate-900">{goal.name}</h3>
                        {isComplete && (
                          <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                            Complete! 🎉
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500">
                        {formatCurrency(goal.savedAmount)} saved of {formatCurrency(goal.targetAmount)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => setEditingGoal(goal)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
                        title="Edit goal"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(goal.id)}
                        disabled={deletingId === goal.id || isPending}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition disabled:opacity-50"
                        title="Delete goal"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  {/* ── Progress bar ── */}
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs text-slate-400">
                      <span>Progress</span>
                      <span className="font-medium">{goal.progressPercent}%</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        className={cn(
                          "h-full rounded-full",
                          isComplete
                            ? "bg-green-500"
                            : goal.progressPercent > 50
                            ? "bg-amber-500"
                            : "bg-amber-400"
                        )}
                        initial={{ width: 0 }}
                        animate={{ width: `${goal.progressPercent}%` }}
                        transition={{ duration: 0.9, ease: "easeOut", delay: i * 0.06 }}
                      />
                    </div>
                  </div>

                  {/* ── Projection + contribute button ── */}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    {!isComplete && monthlyIncome > 0 && (
                      <p className="text-xs text-slate-500">
                        📅{" "}
                        <strong className="text-amber-700">
                          {monthsNeeded === Infinity
                            ? "Set income first"
                            : monthsNeeded === 0
                            ? "Goal reached!"
                            : `${monthsNeeded} month${monthsNeeded === 1 ? "" : "s"} at ${selectedPercent}%`}
                        </strong>
                      </p>
                    )}
                    {!isComplete && (
                      <button
                        onClick={() => setContributingGoal(goal)}
                        className="shrink-0 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600 transition"
                      >
                        + Add savings
                      </button>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>

        {/* ── Add goal button ── */}
        <motion.button
          onClick={() => setShowCreateForm(true)}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="w-full rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/50 py-4 text-sm font-semibold text-amber-600 hover:border-amber-300 hover:bg-amber-50 transition-all"
        >
          + Add a new goal
        </motion.button>
      </div>

      {/* ── Modals ── */}
      <AnimatePresence>
        {showCreateForm && (
          <SavingsGoalForm
            onClose={() => setShowCreateForm(false)}
            monthlyIncome={monthlyIncome}
          />
        )}
        {editingGoal && (
          <SavingsGoalForm
            onClose={() => setEditingGoal(null)}
            monthlyIncome={monthlyIncome}
            existingGoal={editingGoal}
          />
        )}
        {contributingGoal && (
          <ContributionModal
            goal={contributingGoal}
            onClose={() => setContributingGoal(null)}
            monthlyIncome={monthlyIncome}
            onGoalCompleted={(completedGoal) => {
              setCelebratingGoal(completedGoal);
            }}
          />
        )}
        {celebratingGoal && (
          <GoalCelebrationModal
            goalName={celebratingGoal.name}
            goalEmoji={celebratingGoal.emoji}
            amount={celebratingGoal.targetAmount}
            onClose={() => setCelebratingGoal(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
