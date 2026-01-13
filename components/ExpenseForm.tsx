'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { expenseSchema, type ExpenseFormData } from '@/lib/schema';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
// Simple UI Components (inline for now or extracted later)
// We will simply use standard HTML elements styled with Tailwind for MVP speed

const CATEGORIES = ["Shopping", "Food", "Transport", "Entertainment", "Health", "Bills", "Other"];
const ACCOUNTS = ["Rupay", "Cash", "Credit Card", "Bank Transfer"];
const TYPES = ["Expense", "Income"]; // Transfer logic might be complex, keeping simple

export function ExpenseForm() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors },
    } = useForm<ExpenseFormData>({
        resolver: zodResolver(expenseSchema),
        defaultValues: {
            date: new Date(),
            type: "Expense",
            amount: 0,
        },
    });

    const onSubmit = async (data: ExpenseFormData) => {
        setIsSubmitting(true);
        setSuccessMessage(null);
        setErrorMessage(null);

        try {
            const res = await fetch('/api/submit-expense', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            const result = await res.json();

            if (!res.ok) {
                throw new Error(result.details || result.error || 'Failed to submit');
            }

            setSuccessMessage('Expense saved to Notion!');
            reset({
                date: new Date(),
                type: "Expense",
                amount: 0,
                name: "",
                category: "",
                fromAccount: "",
            });
        } catch (error: any) {
            setErrorMessage(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 w-full max-w-md mx-auto p-4">

            {/* Name Input */}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Item Name</label>
                <input
                    {...register('name')}
                    type="text"
                    placeholder="e.g. Extension Cable"
                    className="w-full bg-[#202020] border border-[#333] rounded-lg p-3 text-white focus:outline-none focus:border-white transition-colors"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            {/* Date & Type Row */}
            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-400 mb-1">Date</label>
                    <Controller
                        control={control}
                        name="date"
                        render={({ field }) => (
                            <input
                                type="date"
                                value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                                onChange={(e) => field.onChange(new Date(e.target.value))}
                                className="w-full bg-[#202020] border border-[#333] rounded-lg p-3 text-white focus:outline-none focus:border-white transition-colors appearance-none"
                            />
                        )}
                    />
                    {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>}
                </div>
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-400 mb-1">Type</label>
                    <select
                        {...register('type')}
                        className="w-full bg-[#202020] border border-[#333] rounded-lg p-3 text-white focus:outline-none focus:border-white transition-colors appearance-none"
                    >
                        {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                </div>
            </div>


            {/* Category */}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Category</label>
                <div className="relative">
                    <select
                        {...register('category')}
                        className="w-full bg-[#202020] border border-[#333] rounded-lg p-3 text-white focus:outline-none focus:border-white transition-colors appearance-none"
                    >
                        <option value="" disabled>Select Category</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {/* Simple Custom Arrow could go here */}
                </div>
                {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
            </div>

            {/* Amount */}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Amount</label>
                <div className="relative">
                    <span className="absolute left-3 top-3 text-gray-500">₹</span>
                    <input
                        {...register('amount', { valueAsNumber: true })}
                        type="number"
                        step="0.01"
                        className="w-full bg-[#202020] border border-[#333] rounded-lg p-3 pl-8 text-white focus:outline-none focus:border-white transition-colors"
                    />
                </div>
                {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
            </div>


            {/* From Account */}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">From Account</label>
                <select
                    {...register('fromAccount')}
                    className="w-full bg-[#202020] border border-[#333] rounded-lg p-3 text-white focus:outline-none focus:border-white transition-colors appearance-none"
                >
                    <option value="" disabled>Select Account</option>
                    {ACCOUNTS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                {errors.fromAccount && <p className="text-red-500 text-xs mt-1">{errors.fromAccount.message}</p>}
            </div>

            {/* Messages */}
            {successMessage && (
                <div className="p-3 bg-green-900/30 border border-green-800 text-green-400 rounded-lg text-sm text-center">
                    {successMessage}
                </div>
            )}
            {errorMessage && (
                <div className="p-3 bg-red-900/30 border border-red-800 text-red-400 rounded-lg text-sm text-center">
                    {errorMessage}
                </div>
            )}

            {/* Submit Button */}
            <button
                type="submit"
                disabled={isSubmitting}
                className={clsx(
                    "w-full bg-white text-black font-bold text-lg p-3 rounded-full mt-4 flex items-center justify-center transition-opacity",
                    isSubmitting && "opacity-70 cursor-not-allowed"
                )}
            >
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Save Expense"}
            </button>

        </form>
    );
}
