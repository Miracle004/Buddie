/**
 * BudgetSummaryCard — shows income / spent / saved with an amount and optional percentage
 */

"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/lib/utils/finance";
import { cn } from "@/lib/utils/helpers";

interface BudgetSummaryCardProps {
  label: string;
  amount: number;
  icon: string;
  variant: "income" | "spent" | "saved";
  percentage?: number;
}

const VARIANT_STYLES = {
  income: "bg-indigo-50 text-indigo-700 border-indigo-100",
  spent:  "bg-red-50 text-red-700 border-red-100",
  saved:  "bg-green-50 text-green-700 border-green-100",
};

export function BudgetSummaryCard({
  label,
  amount,
  icon,
  variant,
  percentage,
}: BudgetSummaryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "rounded-2xl border p-4 shadow-sm",
        VARIANT_STYLES[variant]
      )}
    >
      <div className="flex items-center gap-2 text-sm font-medium opacity-70">
        <span>{icon}</span>
        {label}
      </div>
      <div className="mt-1 text-2xl font-extrabold">
        {formatCurrency(amount)}
      </div>
      {percentage !== undefined && (
        <div className="mt-1 text-xs opacity-60">
          {percentage.toFixed(0)}% of income
        </div>
      )}
    </motion.div>
  );
}
