import { ExpenseForm } from "@/components/ExpenseForm";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#191919]">
      <div className="w-full max-w-md mb-8 px-4">
        <h1 className="text-3xl font-bold text-white mb-2">New Expense</h1>
        <p className="text-gray-400">Add a record to Notion.</p>
      </div>
      <ExpenseForm />
    </main>
  );
}
