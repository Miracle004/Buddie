/**
 * Zod validation schemas for savings
 */

import { z } from "zod";

export const savingsGoalSchema = z.object({
  name: z.string().min(1, "Goal name is required").max(80, "Name too long"),
  targetAmount: z
    .number({ invalid_type_error: "Target amount must be a number" })
    .positive("Target must be greater than 0"),
  emoji: z.string().optional(),
});

export const savingsContributionSchema = z.object({
  goalId: z.string().min(1),
  amount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Contribution must be greater than 0"),
  month: z.coerce.date(),
});

export type SavingsGoalInput = z.infer<typeof savingsGoalSchema>;
export type SavingsContributionInput = z.infer<typeof savingsContributionSchema>;
