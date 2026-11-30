
import { useEffect, useState } from "react";
import { getCityCosts, getProfile, getSavedBudgets, saveBudget } from "../utils/api";
import { amountFor } from "../utils/epi_categories.js";
import { costColor, formatHousehold } from "../utils/formatters";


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

const MAX_SALARY = 9999999;
const MAX_MONTHLY_EXPENSE = 999999;

const budgetPresets = [
	{
		name: "Low Spendning example",
		description: "",
		percentages: {
			housing: 25,
			groceries: 10,
			transportation: 10,
			healthcare: 5,
			childcare: 0,
			taxes: 15,
			otherExpenses: 5,
		},
	},
	{
		name: "High Spending example",
		description: "",
		percentages: {
			housing: 30,
			groceries: 15,
			transportation: 15,
			healthcare: 10,
			childcare: 8.33,
			taxes: 15,
			otherExpenses: 5,
		},
	},
	{
		name: "Family example",
		description: "",
		percentages: {
			housing: 30,
			groceries: 10.9,
			transportation: 7.6,
			healthcare: 6.55,
			childcare: 10.9,
			taxes: 17.45,
			otherExpenses: 7.64,
		},
	},
];

function getPresetBudget(preset, annualSalary) {
	return {
		...emptyBudget,
		yearlyIncome: String(annualSalary),
		...Object.fromEntries(
			Object.entries(preset.percentages).map(([field, percentage]) => [
				field,
				String(Math.round((annualSalary * percentage) / 1200)),
			])
		),
	};
}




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
	// profileCity supplies the city place_ID; cityCosts stores the matching benchmark response.
	const [profileCity, setProfileCity] = useState(null);
	const [profileSalary, setProfileSalary] = useState(null);
	const [profileCityError, setProfileCityError] = useState("");
	const [profileCityLoading, setProfileCityLoading] = useState(
		Boolean(localStorage.getItem("authToken"))
	);
	const [cityCosts, setCityCosts] = useState(null);
	const [cityCostsLoading, setCityCostsLoading] = useState(false);
	const [cityCostsError, setCityCostsError] = useState("");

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

	// Load the profile city first; its place_ID is needed to request city benchmarks.
	useEffect(() => {
		const token = localStorage.getItem("authToken");
		if (!token) return;

		let active = true;

		async function loadProfileCity() {
			try {
				const profile = await getProfile();
				if (active) {
					setProfileCity(profile.city);
					setProfileSalary(profile.salary);
				}
			} catch (error) {
				if (active) setProfileCityError(error.message);
			} finally {
				if (active) setProfileCityLoading(false);
			}
		}


		loadProfileCity();

		return () => {
			active = false;
		};
	}, []);

	// Fetch the city's Census rent and household-specific county EPI breakdown.
	useEffect(() => {
		if (!profileCity?.place_ID) {
			setCityCosts(null);
			setCityCostsLoading(false);
			return;
		}

		let active = true;

		async function loadCityCost() {
			setCityCosts(null);
			setCityCostsLoading(true);
			setCityCostsError("");
			try {
				const data = await getCityCosts(profileCity.place_ID);
				if (active) setCityCosts(data);
			} catch (error) {
				if (active) setCityCostsError(error.message);
			} finally {
				if (active) setCityCostsLoading(false);
			}
		}

		loadCityCost();

		return () => {
			active = false;
		};
	}, [profileCity?.place_ID]);

	function handleChange(event) {
		const { name, value } = event.target;

		const maxValue = name === "yearlyIncome" ? 9999999 : 999999;

		 if (value === "") {
			setBudget((current) => ({ ...current, [name]: "" }));
			return;
		}

		const cappedValue = Math.min(
			Math.max(Number(value), 0),
			maxValue
		);

		setBudget((currentBudget) => ({ ...currentBudget, [name]: String(cappedValue) }));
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
			setSavedBudgetsError("");
			setSaveBudgetSuccess(`"${saved.name}" saved.`);
			setBudgetName("");
			setIsSaveDialogOpen(false);
		} catch (error) {
			setSaveBudgetError(error.message);
		} finally {
			setSavingBudget(false);
		}
	}

	const yearlyIncome = Number(budget.yearlyIncome) || 0;
	const profileSalaryNumber = Number(profileSalary);
	const hasProfileSalary = profileSalary !== null &&
		profileSalary !== "" &&
		Number.isFinite(profileSalaryNumber) &&
		profileSalaryNumber >= 0;
	const breakdown = cityCosts?.breakdown;
	// The breakdown keeps rent in city data and other costs in county EPI data;
	// amountFor converts each annual value to a monthly estimate.
	const rentEstimate = breakdown ? amountFor(breakdown, "housing") : null;
	const foodEstimate = breakdown ? amountFor(breakdown, "food") : null;
	const transportationEstimate = breakdown ? amountFor(breakdown, "transportation") : null;
	const healthcareEstimate = breakdown ? amountFor(breakdown, "healthcare") : null;
	const childcareEstimate = breakdown ? amountFor(breakdown, "childcare") : null;
	const taxesEstimate = breakdown ? amountFor(breakdown, "taxes") : null;
	const otherNecessitiesEstimate = breakdown ? amountFor(breakdown, "other_necessities") : null;
	// Only show a benchmark total when every displayed category has an estimate.
	const benchmarkTotal = rentEstimate != null &&
		foodEstimate != null &&
		transportationEstimate != null &&
		healthcareEstimate != null &&
		childcareEstimate != null &&
		taxesEstimate != null &&
		otherNecessitiesEstimate != null
		? rentEstimate + foodEstimate + transportationEstimate + healthcareEstimate +
			childcareEstimate + taxesEstimate + otherNecessitiesEstimate
		: null;
	// These totals compare only the seven categories shown below; utilities are not in the breakdown.
	// Blank budget inputs count as zero here and are identified in the total's label.
	const budgetInputTotal =
		(Number(budget.housing) || 0) +
		(Number(budget.groceries) || 0) +
		(Number(budget.transportation) || 0) +
		(Number(budget.healthcare) || 0) +
		(Number(budget.childcare) || 0) +
		(Number(budget.taxes) || 0) +
		(Number(budget.otherExpenses) || 0);
	const hasIncompleteBudgetInputs =
		budget.housing === "" ||
		budget.groceries === "" ||
		budget.transportation === "" ||
		budget.healthcare === "" ||
		budget.childcare === "" ||
		budget.taxes === "" ||
		budget.otherExpenses === "";

	const getMonthlyDifference = (inputValue, estimate) => {
		if (estimate == null || inputValue === "" || inputValue == null) return null;
		return Number(inputValue) - Number(estimate);
	};


	const rentEstimateDifference = getMonthlyDifference(budget.housing, rentEstimate);
	const foodEstimateDifference = getMonthlyDifference(budget.groceries, foodEstimate);
	const transportationEstimateDifference = getMonthlyDifference(budget.transportation, transportationEstimate);
	const healthcareEstimateDifference = getMonthlyDifference(budget.healthcare, healthcareEstimate);
	const childcareEstimateDifference = getMonthlyDifference(budget.childcare, childcareEstimate);
	const taxesEstimateDifference = getMonthlyDifference(budget.taxes, taxesEstimate);
	const otherNecessitiesEstimateDifference = getMonthlyDifference(budget.otherExpenses, otherNecessitiesEstimate);
	const totalEstimateDifference = getMonthlyDifference(budgetInputTotal, benchmarkTotal);

	const formatMonthlyDifference = (difference) => {
		if (difference == null) return "—";
		const sign = difference >= 0 ? "+" : "-";
		const value = Math.abs(difference);
		return `${sign}$${value.toLocaleString()} / month`;
	};

	const formatMonthlyBudget = (value) => value === ""
		? "Not entered"
		: `$${Number(value).toLocaleString()} / month`;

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
			<section aria-labelledby="custom-budget-heading" className="mx-auto grid max-w-6xl gap-6 md:grid-cols-[minmax(0,3fr)_minmax(16rem,1fr)]">
				<h2 id="custom-budget-heading" className="mb-0 md:col-span-2">Custom Budget</h2>

				<div className="grid grid-cols-1 gap-6 rounded-xl bg-white p-6 shadow-sm sm:grid-cols-2 sm:p-8">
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
						<input type="number" name="yearlyIncome" value={budget.yearlyIncome} onChange={handleChange} min="0" max="9999999" step="100" placeholder="e.g. 60000" className="w-full max-w-xs border border-secondary/40 p-3 text-left text-primary shadow-sm" />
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
						<input type="number" name="housing" value={budget.housing} onChange={handleChange} min="0" max="999999" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[0].color }} />
					</label>

					{/* <label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[1].color }} />
							Utilities
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("utilities")}</span>
						</span>
						<input type="number" name="utilities" value={budget.utilities} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[1].color }} />
					</label> */}

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[2].color }} />
							Food & Groceries
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("groceries")}</span>
						</span>
						<input type="number" name="groceries" value={budget.groceries} onChange={handleChange} min="0" max="999999" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[2].color }} />
					</label>

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[3].color }} />
							Gas & Auto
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

					<label className="grid gap-2 text-base font-medium text-text-primary">
						<span className="flex items-center gap-2">
							<span aria-hidden="true" className="size-4 rounded-sm" style={{ backgroundColor: expenseCategories[5].color }} />
							Childcare
							<span className="ml-auto text-sm font-normal text-text-secondary">{percentageOfIncome("childcare")}</span>
						</span>
						<input type="number" name="childcare" value={budget.childcare} onChange={handleChange} min="0" step="1" placeholder="0.00" className="w-full border border-secondary/40 p-3 shadow-sm" style={{ color: expenseCategories[5].color }} />
					</label>

					{isSaveDialogOpen && (
						<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"> 
							<div 
								role="dialog"
								aria-modal="true"
								aria-labelledby="save-budget-heading"
								className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
							>
								<h3 id="save-budget-heading" className="mb-4 text-lg font-semibold text-text-primary">
									Save Budget
								</h3>

								{ <form 
									onSubmit={(event) => {
										event.preventDefault();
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
											autoFocus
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
				</div>
				<aside aria-label="Additional budget information" className="min-h-48 rounded-xl border border-secondary/40 bg-white p-4 shadow-sm" >
					<h3 className="mb-4 border-b border-secondary/40 pb-3 text-center text-lg font-semibold text-text-primary">
						Saved budgets
					</h3>
					<div className="mb-5">
						<h4 className="mb-1 text-sm font-semibold text-text-primary">Preset budgets</h4>
						<p className="mb-2 text-xs text-text-secondary">
							Examples only. Monthly amounts use percentages of your saved annual salary, before deductions. Loading one replaces the form values.
						</p>
						{profileCityLoading && (
							<p role="status" className="text-sm text-text-secondary">Loading your profile salary...</p>
						)}
						{!profileCityLoading && !hasProfileSalary && (
							<p className="text-sm text-text-secondary">
								{profileCityError
									? "Couldn't load your profile. Try refreshing to use salary-based presets."
									: localStorage.getItem("authToken")
										? "No salary is available in your profile. Add one to use these presets."
									: "Sign in to use presets based on your profile salary."}
							</p>
						)}
						{!profileCityLoading && hasProfileSalary && (
							<ul className="grid gap-4">
								{budgetPresets.map((preset) => (
									<li key={preset.name}>
										<button
											type="button"
											onClick={() => setBudget(getPresetBudget(preset, profileSalaryNumber))}
											className="w-full rounded-lg border border-border p-3 text-left text-sm text-text-primary transition duration-150 ease-in-out hover:border-primary hover:bg-primary/5 hover:shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
										>
											<span className="block font-medium">{preset.name}</span>
											<span className="mt-1 block text-xs text-text-secondary">{preset.description}</span>
										</button>
									</li>
								))}
							</ul>
						)}
					</div>
					<div className="mb-3 border-t border-secondary/40 pt-3">
						<h4 className="text-sm font-semibold text-text-primary">Custom user budgets</h4>
					</div>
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
						<ul className="grid gap-4">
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
										className="w-full rounded-lg border border-border p-3 text-left text-sm text-text-primary transition duration-150 ease-in-out hover:border-primary hover:bg-primary/5 hover:shadow-sm active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
									>
										{saved.name}
									</button>
								</li>
							))}
						</ul>
					)}

				</aside>

			</section>

			<div className="mx-auto mt-6 max-w-6xl rounded-xl border border-secondary/40 bg-white p-4 shadow-sm">
					<h3 className="mb-1 text-lg font-semibold text-text-primary">
						Your saved city
					</h3>

					{profileCityLoading && (
						<p className="text-sm text-text-secondary">Loading your city...</p>
					)}

					 {profileCityError && (
						<p role="alert" className="text-sm text-danger">{profileCityError}</p>
					)}

					{!profileCityLoading && !profileCityError && (
						<p className="text-sm text-text-secondary">
							{profileCity
								? `${profileCity.name}, ${profileCity.state}`
							: localStorage.getItem("authToken")
								? "No city is saved to your profile."
								: "Sign in to see your saved city."}
						</p>
					)}

					{cityCostsError && (
						<p role="alert" className="text-sm text-danger">
							{cityCostsError}
						</p>
					)}

					{cityCostsLoading && (
						<p role="status" className="mt-3 text-sm text-text-secondary">
							Loading city benchmarks...
						</p>
					)}

					{!cityCostsLoading && cityCosts && !cityCosts.breakdown && (
						<p className="mt-3 text-sm text-text-secondary">
							No EPI benchmark data is available for this city and household.
						</p>
					)}

					{breakdown && (
						<div className="mt-4 rounded-xl border border-secondary/40 bg-white p-5">
							<h3 className="text-lg font-semibold text-text-primary">
								What it costs to live here
							</h3>
							<p className="mb-4 text-sm text-text-secondary">
								Monthly estimates for {formatHousehold(breakdown.household)}.
								&nbsp;Rent is city-level; the remaining estimates are for {breakdown.county.name}.
							</p>
							<div className="overflow-x-auto">
								<table className="w-full min-w-[36rem] border-collapse text-left">
									<thead>
										<tr className="border-b border-secondary/40 text-sm text-text-secondary">
											<th scope="col" className="py-2 pr-4 font-medium">Category</th>
											<th scope="col" className="py-2 px-4 font-medium">City / EPI estimate</th>
											<th scope="col" className="py-2 pl-4 font-medium">Your monthly input</th>
											<th scope="col" className="py-2 pl-4 font-medium">Compared to estimate</th>
										</tr>
									</thead>
									<tbody>
										{/* Each row pairs one monthly benchmark with the matching custom-budget field. */}
										<tr className="border-b border-secondary/20">
											<th scope="row" className="py-3 pr-4 font-medium text-text-primary">Rent</th>
											<td className="py-3 px-4 text-text-primary">{rentEstimate == null ? "Unavailable" : `$${rentEstimate.toLocaleString()} / month`}</td>
											<td className="py-3 pl-4 text-text-secondary">{formatMonthlyBudget(budget.housing)}</td>
											<td className={`py-3 pl-4 text-text-secondary ${costColor(rentEstimateDifference)}`}>{formatMonthlyDifference(rentEstimateDifference)}</td>
										</tr>
										<tr className="border-b border-secondary/20">
											<th scope="row" className="py-3 pr-4 font-medium text-text-primary">Food &amp; Groceries</th>
											<td className="py-3 px-4 text-text-primary">{foodEstimate == null ? "Unavailable" : `$${foodEstimate.toLocaleString()} / month`}</td>
											<td className="py-3 pl-4 text-text-secondary">{formatMonthlyBudget(budget.groceries)}</td>
											<td className={`py-3 pl-4 text-text-secondary ${costColor(foodEstimateDifference)}`}>{formatMonthlyDifference(foodEstimateDifference)}</td>
										</tr>
										<tr className="border-b border-secondary/20">
											<th scope="row" className="py-3 pr-4 font-medium text-text-primary">Transportation</th>
											<td className="py-3 px-4 text-text-primary">{transportationEstimate == null ? "Unavailable" : `$${transportationEstimate.toLocaleString()} / month`}</td>
											<td className="py-3 pl-4 text-text-secondary">{formatMonthlyBudget(budget.transportation)}</td>
											<td className={`py-3 pl-4 text-text-secondary ${costColor(transportationEstimateDifference)}`}>{formatMonthlyDifference(transportationEstimateDifference)}</td>
										</tr>
										<tr className="border-b border-secondary/20">
											<th scope="row" className="py-3 pr-4 font-medium text-text-primary">Healthcare</th>
											<td className="py-3 px-4 text-text-primary">{healthcareEstimate == null ? "Unavailable" : `$${healthcareEstimate.toLocaleString()} / month`}</td>
											<td className="py-3 pl-4 text-text-secondary">{formatMonthlyBudget(budget.healthcare)}</td>
											<td className={`py-3 pl-4 text-text-secondary ${costColor(healthcareEstimateDifference)}`}>{formatMonthlyDifference(healthcareEstimateDifference)}</td>
										</tr>
										<tr className="border-b border-secondary/20">
											<th scope="row" className="py-3 pr-4 font-medium text-text-primary">Childcare</th>
											<td className="py-3 px-4 text-text-primary">{childcareEstimate == null ? "Unavailable" : `$${childcareEstimate.toLocaleString()} / month`}</td>
											<td className="py-3 pl-4 text-text-secondary">{formatMonthlyBudget(budget.childcare)}</td>
											<td className={`py-3 pl-4 text-text-secondary ${costColor(childcareEstimateDifference)}`}>{formatMonthlyDifference(childcareEstimateDifference)}</td>
										</tr>
										<tr className="border-b border-secondary/20">
											<th scope="row" className="py-3 pr-4 font-medium text-text-primary">Taxes</th>
											<td className="py-3 px-4 text-text-primary">{taxesEstimate == null ? "Unavailable" : `$${taxesEstimate.toLocaleString()} / month`}</td>
											<td className="py-3 pl-4 text-text-secondary">{formatMonthlyBudget(budget.taxes)}</td>
											<td className={`py-3 pl-4 text-text-secondary ${costColor(taxesEstimateDifference)}`}>{formatMonthlyDifference(taxesEstimateDifference)}</td>
										</tr>
										<tr>
											<th scope="row" className="py-3 pr-4 font-medium text-text-primary">Other necessities</th>
											<td className="py-3 px-4 text-text-primary">{otherNecessitiesEstimate == null ? "Unavailable" : `$${otherNecessitiesEstimate.toLocaleString()} / month`}</td>
											<td className="py-3 pl-4 text-text-secondary">{formatMonthlyBudget(budget.otherExpenses)}</td>
											<td className={`py-3 pl-4 text-text-secondary ${costColor(otherNecessitiesEstimateDifference)}`}>{formatMonthlyDifference(otherNecessitiesEstimateDifference)}</td>
										</tr>
									</tbody>
									<tfoot>
										<tr className="border-t-2 border-secondary/40">
											<th scope="row" className="py-3 pr-4 font-semibold text-text-primary">Total</th>
											<td className="py-3 pl-4 font-semibold text-text-primary">
												{benchmarkTotal == null ? "Unavailable" : `$${benchmarkTotal.toLocaleString()} / month`}
											</td>
											<td className="py-3 px-4 font-semibold text-text-primary">
												${budgetInputTotal.toLocaleString()} / month
												{hasIncompleteBudgetInputs && (
													<span className="ml-1 text-xs font-normal text-text-secondary">(entered fields only)</span>
												)}
											</td>
											<td className={`py-3 pl-4 font-semibold text-text-primary ${costColor(totalEstimateDifference)}`}>{formatMonthlyDifference(totalEstimateDifference)}</td>
										</tr>
									</tfoot>
								</table>
							</div>
						</div>
					)}
			</div>
		</main>
	);
}

export default BudgetPage;
