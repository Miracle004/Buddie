/**
 * Zod validation schemas for expenses
 */

import { z } from "zod";

export const expenseSchema = z.object({
  categoryId: z.string().min(1, "Please select a category"),
  amount: z
    .number({ invalid_type_error: "Amount must be a number" })
    .positive("Amount must be greater than 0")
    .multipleOf(0.01, "Max 2 decimal places"), // WHY: Prevents values like 10.999
  note: z.string().max(200, "Note too long").optional(),
  date: z.coerce.date(), // WHY: coerce handles string → Date conversion from form inputs
});

export const budgetSchema = z.object({
  month: z.coerce.date(),
  income: z
    .number({ invalid_type_error: "Income must be a number" })
    .positive("Income must be greater than 0"),
});

export type ExpenseInput = z.infer<typeof expenseSchema>;
export type BudgetInput = z.infer<typeof budgetSchema>;
