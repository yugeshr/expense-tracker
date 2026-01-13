import { z } from 'zod';

export const expenseSchema = z.object({
    name: z.string().min(1, "Name is required"),
    amount: z.number().min(0, "Amount must be positive"),
    date: z.date(),
    type: z.enum(["Expense", "Income", "Transfer"]),
    category: z.string().min(1, "Category is required"),
    fromAccount: z.string().min(1, "From Account is required"),
    toAccount: z.string().optional(),
    summary: z.string().optional(),
});

export type ExpenseFormData = z.infer<typeof expenseSchema>;
