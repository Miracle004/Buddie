/**
 * ProjectionCard — shows days left and projected fund exhaustion
 *
 * Replaces the inline projection block on the dashboard.
 * Colour-coded: green if on track, red if funds run out before month end.
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/lib/utils/finance";

interface ProjectionCardProps {
  daysLeft: number;
  projectedRunout: number | null; // null means funds cover full month
  income: number;
  totalSpent: number;
}

export function ProjectionCard({ daysLeft, projectedRunout, income, totalSpent }: ProjectionCardProps) {
  const isOnTrack = projectedRunout === null || projectedRunout >= daysLeft;
  const remaining = income - totalSpent;

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
      <h3 className="mb-3 font-semibold text-slate-800">This month&apos;s forecast</h3>

      <div className="space-y-3">
        {/* Days left */}
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Days left in month</span>
          <span className="font-semibold text-slate-800">{daysLeft} days</span>
        </div>

        {/* Remaining balance */}
        {income > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Balance remaining</span>
            <span className={`font-semibold ${remaining < 0 ? "text-red-500" : "text-slate-800"}`}>
              {formatCurrency(Math.abs(remaining))}
              {remaining < 0 ? " over" : ""}
            </span>
          </div>
        )}

        {/* Projected runout */}
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Funds last until</span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`font-semibold ${isOnTrack ? "text-green-600" : "text-red-500"}`}
          >
            {projectedRunout === null
              ? "✓ End of month"
              : isOnTrack
              ? `✓ ${projectedRunout} more days`
              : `⚠ ${projectedRunout} more days`}
          </motion.span>
        </div>

        {/* Visual bar: how much of income is spent */}
        {income > 0 && (
          <div>
            <div className="mb-1 flex justify-between text-xs text-slate-400">
              <span>Spending rate</span>
              <span>{Math.min(100, Math.round((totalSpent / income) * 100))}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <motion.div
                className={`h-full rounded-full ${
                  totalSpent / income > 1
                    ? "bg-red-500"
                    : totalSpent / income > 0.8
                    ? "bg-orange-400"
                    : "bg-green-500"
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (totalSpent / income) * 100)}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
