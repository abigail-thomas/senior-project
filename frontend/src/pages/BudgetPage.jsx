
import { useEffect, useState } from "react";

const storageKey = "customBudget";
const emptyBudget = {
	yearlyIncome: "",
	housing: "",
	utilities: "",
	groceries: "",
	transportation: "",
	healthcare: "",
	childcare: "",
	taxes: "",
	otherExpenses: "",
};

const expenseCategories = [
	{ field: "housing", color: "var(--color-housing)" },
	{ field: "utilities", color: "var(--color-text-secondary)" },
	{ field: "groceries", color: "var(--color-food)" },
	{ field: "transportation", color: "var(--color-transport)" },
	{ field: "healthcare", color: "var(--color-health)" },
	{ field: "childcare", color: "var(--color-childcare)" },
	{ field: "taxes", color: "var(--color-taxes)" },
	{ field: "otherExpenses", color: "var(--color-other)" },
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
	let remainingIncome = yearlyIncome;
	expenseCategories.forEach(({ field }) => {
		remainingIncome -= (Number(budget[field]) || 0) * 12;
	});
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

	barStops.push(`var(--color-borders) ${filledPercent}% 100%`);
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
						<input type="number" name="yearlyIncome" value={budget.yearlyIncome} onChange={handleChange} min="0" step="100" placeholder="e.g. 60000" className="w-full max-w-xs border border-secondary/40 p-3 text-left text-primary shadow-sm" />
					</label>
					<div
						aria-hidden="true"
						className="h-6 w-full overflow-hidden rounded-xl border border-secondary/40 shadow-sm sm:col-span-2"
                        style={{ background: barBackground }}
					/>
					{yearlyIncome > 0 && (
						<p className="text-center text-sm font-medium text-text-primary sm:col-span-2">
							Estimated yearly income remaining: {remainingIncome.toLocaleString("en-US", {
								style: "currency",
								currency: "USD",
								maximumFractionDigits: 0,
							})}
						</p>
					)}

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[0].color }} />
							Housing
						</span>
						<input type="number" name="housing" value={budget.housing} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[0].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[1].color }} />
							Utilities
						</span>
						<input type="number" name="utilities" value={budget.utilities} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[1].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[2].color }} />
							Food
						</span>
						<input type="number" name="groceries" value={budget.groceries} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[2].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[3].color }} />
							Transportation
						</span>
						<input type="number" name="transportation" value={budget.transportation} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[3].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[4].color }} />
							Healthcare
						</span>
						<input type="number" name="healthcare" value={budget.healthcare} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[4].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[5].color }} />
							Childcare
						</span>
						<input type="number" name="childcare" value={budget.childcare} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[5].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[6].color }} />
							Taxes
						</span>
						<input type="number" name="taxes" value={budget.taxes} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[6].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[7].color }} />
							Other necessities
						</span>
						<input type="number" name="otherExpenses" value={budget.otherExpenses} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[7].color }} />
					</label>
				</form>
			</section>
		</main>
	);
}

export default BudgetPage;
