
import { useEffect, useState } from "react";

const storageKey = "customBudget";
const emptyBudget = {
	yearlyIncome: "",
	housing: "",
	utilities: "",
	groceries: "",
	transportation: "",
	otherExpenses: "",
};

const expenseCategories = [
    { field: "housing", color: "#0f766e" },
    { field: "utilities", color: "#b45309" },
    { field: "groceries", color: "#78350f" },
    { field: "transportation", color: "#b91c1c" },
    { field: "otherExpenses", color: "#6d28d9" },
];

function loadBudget() {
	try {
		const savedBudget = JSON.parse(localStorage.getItem(storageKey) || "{}");
		return Object.fromEntries(
			Object.keys(emptyBudget).map((field) => [
				field,
				typeof savedBudget[field] === "string" ? savedBudget[field] : "",
			])
		);
	} catch {
		return { ...emptyBudget };
	}
}

function BudgetPage() {
	const [budget, setBudget] = useState(loadBudget);

	useEffect(() => {
		localStorage.setItem(storageKey, JSON.stringify(budget));
	}, [budget]);

	function handleChange(event) {
		const { name, value } = event.target;
		setBudget((currentBudget) => ({ ...currentBudget, [name]: value }));
	}

    const yearlyIncome = Number(budget.yearlyIncome) || 0;
    let filledPercent = 0;
    const barStops = [];

    
    if (yearlyIncome > 0) {
        expenseCategories.forEach(({ field, color }) => {
            const monthlyExpense = Math.max(0, Number(budget[field]) || 0);
            const categoryPercent = (monthlyExpense * 12 / yearlyIncome) * 100;
            const nextPercent = Math.min(filledPercent + categoryPercent, 100);

            if (nextPercent > filledPercent) {
                barStops.push(`${color} ${filledPercent}% ${nextPercent}%`);
                filledPercent = nextPercent;
            }
        });
    }

    barStops.push(`var(--color-bg) ${filledPercent}% 100%`);
    const barBackground = `linear-gradient(to right, ${barStops.join(", ")})`;

	return (
		<main className="min-h-screen bg-bg px-6 py-12 font-gabarito">
			<section aria-labelledby="custom-budget-heading" className="mx-auto max-w-3xl">
				<h2 id="custom-budget-heading" className="mb-6">Custom Budget</h2>

				<form className="grid grid-cols-1 gap-6 rounded-xl bg-white p-6 shadow-sm sm:grid-cols-2 sm:p-8">
					<label className="grid justify-items-center gap-2 text-center text-lg font-medium text-text-primary sm:col-span-2">
						<span className="flex items-center gap-2">
							Yearly Income
						</span>
						<input type="number" name="yearlyIncome" value={budget.yearlyIncome} onChange={handleChange} min="0" step="100" placeholder="e.g. 60000" className="w-full max-w-xs border border-secondary/40 p-3 text-left text-[#1d4ed8] shadow-sm placeholder:text-[#1d4ed8]" />
					</label>
					<div
						aria-hidden="true"
						className="h-6 w-full overflow-hidden rounded-xl border border-secondary/40 shadow-sm sm:col-span-2"
                        style={{ background: barBackground }}
					/>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm bg-[#0f766e]" />
							Housing
						</span>
						<input type="number" name="housing" value={budget.housing} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 text-[#0f766e] shadow-sm placeholder:text-[#0f766e]" />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm bg-[#b45309]" />
							Utilities
						</span>
						<input type="number" name="utilities" value={budget.utilities} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 text-[#b45309] shadow-sm placeholder:text-[#b45309]" />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm bg-[#78350f]" />
							Groceries
						</span>
						<input type="number" name="groceries" value={budget.groceries} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 text-[#78350f] shadow-sm placeholder:text-[#78350f]" />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm bg-[#b91c1c]" />
							Transportation
						</span>
						<input type="number" name="transportation" value={budget.transportation} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 text-[#b91c1c] shadow-sm placeholder:text-[#b91c1c]" />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm bg-[#6d28d9]" />
							Other monthly expenses
						</span>
						<input type="number" name="otherExpenses" value={budget.otherExpenses} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 text-[#6d28d9] shadow-sm placeholder:text-[#6d28d9]" />
					</label>
				</form>
			</section>
		</main>
	);
}

export default BudgetPage;
