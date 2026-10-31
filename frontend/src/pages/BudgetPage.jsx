
import { useEffect, useState } from "react";
import { getSavedBudgets, saveBudget } from "../utils/api";
import { Star } from "lucide-react";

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
	const [savedBudgets, setSavedBudgets] = useState([]);
	const [savedBudgetsLoading, setSavedBudgetsLoading] = useState(true);
	const [savedBudgetsError, setSavedBudgetsError] = useState("");
	const [budgetName, setBudgetName] = useState("");
	const [savingBudget, setSavingBudget] = useState(false);
	const [saveBudgetError, setSaveBudgetError] = useState("");
	const [saveBudgetSuccess, setSaveBudgetSuccess] = useState("");
	const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);

	useEffect(() => {
		localStorage.setItem(storageKey, JSON.stringify(budget));
	}, [budget]);

	useEffect(() => {
		const token = localStorage.getItem("authToken");

		if (!token) {
			setSavedBudgetsLoading(false);
			return;
		}

		let active = true;

		async function loadSavedBudgets() {
			try {
				const budgets = await getSavedBudgets(token);
				if (active) setSavedBudgets(budgets);
			} catch (error) {
				if (active) setSavedBudgetsError(error.message);
			} finally {
				if (active) setSavedBudgetsLoading(false);
			}
		}

		loadSavedBudgets();

		return () => {
			active = false;
		};
	}, []);

	function handleChange(event) {
		const { name, value } = event.target;
		setBudget((currentBudget) => ({ ...currentBudget, [name]: value }));
	}

	async function handleSaveBudget () {
		const token = localStorage.getItem("authToken");

		if (!token) {
			setSaveBudgetError("Sign in to save a budget.");
			setSaveBudgetSuccess("");
			return;
		}

		if (!budgetName.trim()) {
			setSaveBudgetError("Enter a name for this budget.");
			setSaveBudgetSuccess("");
			return;
		}

		setSavingBudget(true);
		setSaveBudgetError("");
		setSaveBudgetSuccess("");

		try {
			const saved = await saveBudget(budgetName.trim(), budget, token);
			setSavedBudgets((currentBudgets) => [saved, ...currentBudgets]);
			setSaveBudgetSuccess(`"${saved.name}" saved.`);
			setBudgetName("");
		} catch (error) {
			setSaveBudgetError(error.message);
		} finally {
			setSavingBudget(false);
		}
	}

	const yearlyIncome = Number(budget.yearlyIncome) || 0;
	const percentageOfIncome = (field) => yearlyIncome > 0
		? `${(((Number(budget[field]) || 0) * 12 / yearlyIncome) * 100).toFixed(1)}%`
		: "—";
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
			<section aria-labelledby="custom-budget-heading" className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(16rem,1fr)]">
				<h2 id="custom-budget-heading" className="mb-0 lg:col-span-2">Custom Budget</h2>

				<form className="grid grid-cols-1 gap-6 rounded-xl bg-white p-6 shadow-sm sm:grid-cols-2 sm:p-8">
					<div className="grid gap-3 sm:col-span-2">
						<button
							type="button"
							onClick={() => {
								setSaveBudgetError("");
								setSaveBudgetSuccess("");
								setIsSaveDialogOpen(true);
							}}
							className="inline-flex items-center justify-center gap-2 justify-self-end rounded-xl border border-secondary/40 px-3 py-2 text-sm text-text-primary hover:border-secondary disabled:opacity-50"
						>
							Save Budget
						</button>

						{saveBudgetError && (
							<p role="alert" className="text-sm text-danger sm:col-span-2">
								{saveBudgetError}
							</p>
						)}

						{saveBudgetSuccess && (
							<p role="status" className="text-sm text-success sm:col-span-2">
								{saveBudgetSuccess}
							</p>
						)}
					</div>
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
							<span className="mt-1 block font-normal text-text-secondary">
								Percentages are each monthly expense annualized as a share of yearly income.
							</span>
						</p>
					)}

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[0].color }} />
							Housing
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("housing")}</span>
						</span>
						<input type="number" name="housing" value={budget.housing} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[0].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[1].color }} />
							Utilities
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("utilities")}</span>
						</span>
						<input type="number" name="utilities" value={budget.utilities} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[1].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[2].color }} />
							Food
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("groceries")}</span>
						</span>
						<input type="number" name="groceries" value={budget.groceries} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[2].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[3].color }} />
							Transportation
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("transportation")}</span>
						</span>
						<input type="number" name="transportation" value={budget.transportation} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[3].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[4].color }} />
							Healthcare
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("healthcare")}</span>
						</span>
						<input type="number" name="healthcare" value={budget.healthcare} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[4].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[5].color }} />
							Childcare
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("childcare")}</span>
						</span>
						<input type="number" name="childcare" value={budget.childcare} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[5].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[6].color }} />
							Taxes
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("taxes")}</span>
						</span>
						<input type="number" name="taxes" value={budget.taxes} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[6].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[7].color }} />
							Other necessities
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("otherExpenses")}</span>
						</span>
						<input type="number" name="otherExpenses" value={budget.otherExpenses} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[7].color }} />
					</label>

					{isSaveDialogOpen && (
						<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"> 
							<div 
								role="dialog"
								aria-model="true"
								aria-labelledby="save-budget-heading"
								className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
							>
								<h3 id="save-budget-heading" className="mb-4 text-lg font-semibold text-text-primary">
									Save Budget
								</h3>

								{ <form 
									onSubmit={(event) => {
										event.preventDefeault();
										handleSaveBudget();
									}}
									className="grid gap-4"
								>
									<label className="grid gap-2 text-sm font-medium text-text-primary">
										Budget name
										<input	
											type="text"
											value={budgetName}
											onChange={(event) => setBudgetName(event.target.value)}
											maxLength={100}
											placeholder="e.g. Monthly plan"
											autofocus
											className="w-full border border-secondary/40 p-3 text-base shadow-sm"
										/>
									</label>

									{saveBudgetError && (
										<p role="alert" className="text-sm text-danger">
											{saveBudgetError}
										</p>
									)}

									{saveBudgetSuccess && (
										<p role="status" className="text-sm textsuccess">
											{saveBudgetSuccess}
										</p>
									)}

									<div className="flex justify-end gap-3">
										<button
											type="button"
											onClick={() => setIsSaveDialogOpen(false)}
											className="rounded-xl border border-secondary/40 px-4 py-2 text-text-primary hover:border-secondary"
										>
											Cancel
										</button>

										<button 
											type="submit"
											disabled={savingBudget}
											className="rounded-xl border border-secondary/40 px-4 py-2 text-text-primary hover:border-secondary"
										>
											{savingBudget ? "Saving..." : "Save"}
										</button>
									</div>
								</form>
								}		

							</div>
						</div>
					)}
				</form>
				<aside aria-label="Additional budget information" className="min-h-48 rounded-xl border border-secondary/40 bg-white p-4 shadow-sm" >
					<h3 className="mb-4 border-b border-secondary/40 pb-3 text-center text-lg font-semibold text-text-primary">
						Saved budgets
					</h3>
					{savedBudgetsLoading && (
						<p role="status" className="text-sm text-text-secondary">
							Loading saved budgets...
						</p>
					)}

					{savedBudgetsError && (
						<p role="alert" className="text-sm text-danger">
							{savedBudgetsError}
						</p>
					)}

					{!savedBudgetsLoading && !savedBudgetsError && !localStorage.getItem("authToken") && (
						<p className="text-sm text-text-secondary">
							Sign in to see your saved budgets.
						</p>
					)}

					{!savedBudgetsLoading && !savedBudgetsError &&
						localStorage.getItem("authToken") && savedBudgets.length === 0 && (
							<p className="text-sm text-text-secondary">
								No saved budgets yet.
							</p>
						)}
					
					{!savedBudgetsLoading && !savedBudgetsError && savedBudgets.length > 0 && (
						<ul className="grid gap-2">
							{savedBudgets.map((saved) => (
								<li key={saved.id}>
									<button
										type="button"
										onClick={() => {
											setBudget({
												...emptyBudget,
												...saved.budget,
											});
										}}
										className="w-full rounded-lg border border-border p-3 text-left text-sm text-text-primary hover:border-secondary"
									>
										{saved.name}
									</button>
								</li>
							))}
						</ul>
					)}

				</aside>

			</section>
		</main>
	);
}

export default BudgetPage;
