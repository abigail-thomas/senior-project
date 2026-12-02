import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCityCosts, getCities } from "../utils/api";
import { formatDollar, formatHousehold } from "../utils/formatters";
import { categories, amountFor } from "../utils/epi_categories.js";
import {Plus, X, MoveRight, ArrowLeftRight, Lightbulb, PiggyBank, Sparkles, Pencil, CircleCheck, TriangleAlert} from "lucide-react";

// score color
function scoreStyle(score) {
    if (score >= 70) {
        return { text: "text-success", pill: "bg-success/10 text-success", label: "Comfortable" };
    }
    if (score >= 50) {
        return { text: "text-warning", pill: "bg-warning/10 text-warning", label: "Covers the basics" };
    }
    return { text: "text-danger", pill: "bg-danger/10 text-danger", label: "Below budget" };
}

// shorter category names for the table on phones (falls back to the full label)
const SHORT_LABELS = {
    housing: "Rent",
    food: "Food",
    transportation: "Auto",
    healthcare: "Health",
    taxes: "Taxes",
    other_necessities: "Other",
    childcare: "Childcare",
};

// monthly budget  for a city (form epi) and left over
function monthlyFigures(city) {
    const yearlyBudget = city.breakdown?.adjusted_total;
    const monthlyBudget = yearlyBudget != null ? Math.round(yearlyBudget / 12) : null;
    const monthlySalary = city.personalSalary != null ? city.personalSalary / 12 : null;

    let leftOver = null;
    if (monthlyBudget != null && monthlySalary != null) {
        leftOver = Math.round(monthlySalary - monthlyBudget);
    }

    return { monthlyBudget: monthlyBudget, monthlySalary: monthlySalary, leftOver: leftOver };
}

function CompareCities() {

    // the selected cities to compare, starting with any saved from a previous visit
    const [cityIds, setCityIds] = useState(() => {
        try {
            const saved = localStorage.getItem("compareCities");
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    // every city, for the search
    const [allCities, setAllCities] = useState([]);
    // what the user types
    const [query, setQuery] = useState("");
    // the data from the cities
    const [results, setResults] = useState({});
    // is the add card a dashed button (false) or a search (true)
    const [isAdding, setIsAdding] = useState(false);
    // error
    const [error, setError] = useState(null);

    // load the city list when the page opens
    useEffect(() => {
        async function loadCities() {
            setAllCities(await getCities());
        }
        loadCities();
    }, []);

    // save the chosen cities, so they're still here after leaving and coming back
    useEffect(() => {
        try {
            localStorage.setItem("compareCities", JSON.stringify(cityIds));
        } catch (err) {
            console.log(err);
        }
    }, [cityIds]);

    // when the page opens, load the data for any cities saved from a previous visit in local storage
    useEffect(() => {
        async function loadSavedCities() {
            for (let i = 0; i < cityIds.length; i++) {
                const placeId = cityIds[i];
                try {
                    const data = await getCityCosts(placeId);
                    setResults((current) => {
                        const updated = { ...current };
                        updated[placeId] = data;
                        return updated;
                    });
                } catch (err) {
                    console.error(err);
                    // it can't be loaded anymore, so take it out of the comparison
                    removeCity(placeId);
                }
            }
        }
        loadSavedCities();
    }, []);

    async function addCity(placeId) {
        // if the city is already being compared, or the comparison is full, then skip it in cities
        if (cityIds.includes(placeId) || cityIds.length >= 4) {
            return;
        }

        setError(null);

        // add the new city's id to the end of the list
        setCityIds((current) => [...current, placeId]);

        try {
            const data = await getCityCosts(placeId);

            // keep every city already loaded, and add this one
            setResults((current) => {
                const updated = { ...current };
                updated[placeId] = data;
                return updated;
            });
        } catch (err) {
            setError("Couldn't load that city. Try again.");
            console.error(err);

            // remove from list
            removeCity(placeId);
        }
    }

    // takes a city out of the comparison
    function removeCity(placeId) {
        setCityIds((current) => {
            const kept = [];
            for (let i = 0; i < current.length; i++) {
                if (current[i] !== placeId) {
                    kept.push(current[i]);
                }
            }
            return kept;
        });

        setResults((current) => {
            const remaining = { ...current };
            delete remaining[placeId];
            return remaining;
        });
    }

    // turn the add card back into the dashed button
    function closeSearch() {
        setIsAdding(false);
        setQuery("");
    }

    // user picked a city form search
    function pickCity(placeId) {
        addCity(placeId);
        closeSearch();
    }

    // find the matches, same idea as CityLookup.jsx
    const matches = [];
    const search = query.toLowerCase().replace(/,/g, "").trim();

    if (search) {
        for (let i = 0; i < allCities.length && matches.length < 5; i++) {
            const city = allCities[i];
            const full = `${city.name} ${city.state}`.toLowerCase();

            // skip cities already being compared
            if (full.startsWith(search) && !cityIds.includes(city.place_ID)) {
                matches.push(city);
            }
        }
    }

    // one button per match
    const matchButtons = [];
    for (let i = 0; i < matches.length; i++) {
        const city = matches[i];
        matchButtons.push(
            <button
                key={city.id}
                type="button"
                onClick={() => pickCity(city.place_ID)}
                className="block w-full cursor-pointer px-3 py-2 text-left text-sm transition-colors duration-200 hover:bg-bg"
            >
                {city.name}, {city.state}
            </button>
        );
    }

    // the loaded city with the highest score gets the "Best fit for you" badge
    // only once there are at least two cities to compare
    let bestId = null;
    let bestScore = -1;
    let scoredCount = 0;
    for (let i = 0; i < cityIds.length; i++) {
        const city = results[cityIds[i]];
        if (city && city.personalScore != null) {
            scoredCount += 1;
            if (city.personalScore > bestScore) {
                bestScore = city.personalScore;
                bestId = cityIds[i];
            }
        }
    }

    // build one card per selected city
    // (md:min-h keeps the cards the same height side by side; on phones they stack, so they can be their natural height)
    const cards = [];
    for (let i = 0; i < cityIds.length; i++) {
        const id = cityIds[i];
        const city = results[id];  // this city's data, or undefined if it's still loading

        if (!city) {
            // still loading so shows the cards shape with gray placeholders
            cards.push(
                <div key={id} className="flex md:min-h-[325px] h-full flex-col gap-4 rounded-xl border border-border bg-white p-4 sm:p-6">
                    <div className="h-5 w-32 rounded bg-bg" />
                    <div className="h-3 w-44 rounded bg-bg" />
                    <div className="h-11 w-16 rounded bg-bg" />
                    <div className="mt-auto flex flex-col gap-2 border-t border-border pt-3">
                        <div className="h-3 rounded bg-bg" />
                        <div className="h-3 rounded bg-bg" />
                        <div className="h-3 rounded bg-bg" />
                    </div>
                    <p className="text-xs ">Calculating your score…</p>
                </div>
            );
            continue;
        }

        // the numbers for this card
        const score = city.personalScore;
        const coverage = city.personalCoverage;
        const { monthlyBudget, leftOver } = monthlyFigures(city);

        // the county and metro its in
        let place = city.breakdown?.county?.name || "";
        if (city.location.metro) {
            place = place ? `${place} · ${city.location.metro} metro` : `${city.location.metro} metro`;
        }

        const style = score != null ? scoreStyle(score) : null;
        const isBest = id === bestId && scoredCount >= 2;

        cards.push(
            <div key={id} className="flex md:min-h-[325px] h-full flex-col gap-4 rounded-xl border border-border bg-white p-4 sm:p-6">

                {/* name, area, the score on phones, and x button */}
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <h4 className="text-lg font-semibold text-text-primary">
                                {city.location.city}, {city.location.state}
                            </h4>
                            {/* md and up: the best fit pill next to the name */}
                            {isBest && (
                                <span className="hidden items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary whitespace-nowrap md:inline-flex">
                            <Sparkles className="h-3 w-3 "/> Best fit for you
                                </span>
                            )}
                        </div>

                        {place && <p className="md:min-h-8 text-xs ">{place}</p>}
                    </div>

                    <div className="flex shrink-0 items-start gap-1">
                        {/* phones: just the score number in the corner*/}
                        {score != null && (
                            <span className={`text-3xl font-bold leading-none md:hidden ${style.text}`}>{score}</span>
                        )}
                        <button
                            type="button"
                            onClick={() => removeCity(id)}
                            aria-label={`Remove ${city.location.city}`}
                            className="-mr-2 -mt-1 shrink-0 cursor-pointer rounded-full p-2 text-text-secondary transition duration-200 hover:bg-bg hover:text-text-primary"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* md and up: the score and its label below the name */}
                {score != null ? (
                    <div className="hidden items-baseline gap-2 md:flex">
                        <span className={`text-5xl font-bold leading-none ${style.text}`}>{score}</span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${style.pill}`}>{style.label}</span>
                    </div>
                ) : (
                    <p className="text-sm ">
                        Not enough housing or budget data to score this city.
                    </p>
                )}

                {/* the numbers behind it: three side by side on phones, a list from md up */}
                <div className="mt-auto grid grid-cols-3 gap-2 border-t border-border pt-3 text-sm md:flex md:flex-col">
                    <div className="flex flex-col md:flex-row md:justify-between">
                        <span className="text-xs text-text-secondary md:text-sm">
                            <span className="md:hidden">Covers</span>
                            <span className="hidden md:inline">Income covers</span>
                        </span>
                        <span className="font-semibold">{coverage != null ? `${coverage.toFixed(2)}×` : "—"}</span>
                    </div>
                    <div className="flex flex-col md:flex-row md:justify-between">
                        <span className="text-xs text-text-secondary md:text-sm">
                            <span className="md:hidden">Budget / mo</span>
                            <span className="hidden md:inline">Monthly budget</span>
                        </span>
                        <span className="font-semibold">{monthlyBudget != null ? formatDollar(monthlyBudget) : "—"}</span>
                    </div>
                    <div className="flex flex-col md:flex-row md:justify-between">
                        <span className="text-xs text-text-secondary md:text-sm">
                            <span className="md:hidden">Left over / mo</span>
                            <span className="hidden md:inline">Left over / month</span>
                        </span>
                        <span className={`font-semibold ${leftOver != null && leftOver < 0 ? "text-danger" : ""}`}>
                            {leftOver != null ? formatDollar(leftOver) : "—"}
                        </span>
                    </div>
                </div>

                {/* bottom row: the best fit pill on the left (phones only), the link on the right */}
                <div className="flex items-center justify-between gap-2">
                    {isBest ? (
                        <span className="flex gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary whitespace-nowrap md:hidden">
                            <Sparkles className="h-3 w-3 translate-y-[1.8px]"/> Best fit for you
                        </span>
                    ) : (
                        <span />
                    )}
                    <Link
                        to={`/city/${id}`}
                        className="group ml-auto inline-flex items-center gap-1 text-sm font-semibold text-primary transition duration-300 ease-in-out hover:text-secondary"
                    >
                        View details
                        <MoveRight className="h-4 w-4 transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                    </Link>
                </div>
            </div>
        );
    }

    // the add card, if theres room
    if (cityIds.length < 4) {
        if (!isAdding) {
            // default: the dashed "Add a city" card (a compact button on phones, card-sized from md up)
            cards.push(
                <button
                    key="add"
                    type="button"
                    onClick={() => setIsAdding(true)}
                    className="flex min-h-[120px] md:min-h-[325px] h-full cursor-pointer flex-col items-center justify-center
                    gap-2 rounded-xl border-2 border-dashed border-border text-text-secondary transition duration-200 hover:border-primary hover:bg-primary/5"
                >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary">
                        <Plus className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-semibold text-text-primary">Add a city</span>
                </button>
            );
        } else {
            // searching
            cards.push(
                <div key="add" className="flex md:min-h-[325px] h-full flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:p-6">
                    <div className="flex items-center justify-between">
                        <span className="font-semibold">Add a city</span>
                        <button
                            type="button"
                            onClick={closeSearch}
                            aria-label="Cancel adding a city"
                            className="cursor-pointer rounded-full p-1.5 text-text-secondary transition duration-200 hover:bg-bg hover:text-text-primary"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>

                    <label htmlFor="add-city" className="sr-only">Search for a city</label>
                    <input
                        id="add-city"
                        type="text"
                        autoFocus
                        autoComplete="off"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Escape") {
                                closeSearch();
                            }
                        }}
                        placeholder="Search for a city"
                        className="w-full rounded-xl border border-border px-3 py-2"
                    />

                    {/* the matches, only once something's been typed */}
                    {search && (
                        <div className="flex flex-col overflow-hidden rounded-xl border border-border">
                            {matches.length === 0 && (
                                <p className="px-3 py-2 text-sm">No cities matching that search</p>
                            )}
                            {matchButtons}
                        </div>
                    )}
                </div>
            );
        }
    }

    // the cities that have finished loading, in the order they were added
    const loaded = [];
    for (let i = 0; i < cityIds.length; i++) {
        if (results[cityIds[i]]) {
            loaded.push({ id: cityIds[i], city: results[cityIds[i]] });
        }
    }

    // the table and bars need at least two cities to compare
    const canCompare = loaded.length >= 2;

    // the table's columns: the category, then one per city
    const columns = { gridTemplateColumns: `minmax(0, 1.1fr) repeat(${loaded.length}, minmax(0, 1fr))` };

    // the narrowest the table can get before it scrolls sideways (room for the category plus each city)
    // three cities fit on a phone; four scroll a little
    const tableMinWidth = { minWidth: `${80 + loaded.length * 70}px` };

    // one table row per cost category, with the lowest in each row highlighted
    const costRows = [];
    for (let c = 0; c < categories.length; c++) {
        const category = categories[c];

        // this category's monthly amount in each city
        const values = [];
        let lowest = null;
        let valueCount = 0;
        for (let i = 0; i < loaded.length; i++) {
            const breakdown = loaded[i].city.breakdown;
            const value = breakdown ? amountFor(breakdown, category.key) : null;
            values.push(value);
            if (value) {
                valueCount += 1;
                if (lowest == null || value < lowest) {
                    lowest = value;
                }
            }
        }

        // skip categories no city has (ex: childcare for a household with no children)
        if (valueCount === 0) {
            continue;
        }

        // one cell per city
        const cells = [];
        for (let i = 0; i < values.length; i++) {
            const value = values[i];
            if (!value) {
                cells.push(<span key={i} className="text-right text-text-secondary">—</span>);
            } else if (value === lowest && valueCount > 1) {
                cells.push(
                    <span key={i} className="text-right">
                        <span className="rounded-lg bg-success/10 px-1.5 py-0.5 font-semibold text-success sm:px-2">
                            {formatDollar(value)}
                        </span>
                    </span>
                );
            } else {
                cells.push(<span key={i} className="text-right">{formatDollar(value)}</span>);
            }
        }

        costRows.push(
            <div key={category.key} className="grid items-center gap-2 border-t border-border py-2.5 text-xs sm:gap-3 sm:text-sm" style={columns}>
                <span className="flex items-center gap-2 text-text-secondary">
                    <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${category.color}`} />
                    {/* short name on phones, the full name from sm up */}
                    <span className="sm:hidden">{SHORT_LABELS[category.key] || category.label}</span>
                    <span className="hidden sm:inline">{category.label}</span>
                </span>
                {cells}
            </div>
        );
    }

    const headerCells = [];
    const totalCells = [];
    let lowestTotal = null;
    for (let i = 0; i < loaded.length; i++) {
        const budget = monthlyFigures(loaded[i].city).monthlyBudget;
        if (budget != null && (lowestTotal == null || budget < lowestTotal)) {
            lowestTotal = budget;
        }
    }
    for (let i = 0; i < loaded.length; i++) {
        const city = loaded[i].city;
        const budget = monthlyFigures(city).monthlyBudget;

        headerCells.push(
            <span key={i} className="text-right font-medium text-text-primary">
                {city.location.city}, {city.location.state}
            </span>
        );
        totalCells.push(
            <span key={i} className={`text-right ${budget === lowestTotal ? "text-success" : ""}`}>
                {budget != null ? formatDollar(budget) : "—"}
            </span>
        );
    }


    let mostLeftOver = 0;
    for (let i = 0; i < loaded.length; i++) {
        const left = monthlyFigures(loaded[i].city).leftOver;
        if (left != null && left > mostLeftOver) {
            mostLeftOver = left;
        }
    }

    const leftOverBars = [];
    for (let i = 0; i < loaded.length; i++) {
        const city = loaded[i].city;
        const left = monthlyFigures(city).leftOver;

        // how full the bar is (an empty bar if nothing's left over)
        let width = 0;
        if (left != null && left > 0 && mostLeftOver > 0) {
            width = (left / mostLeftOver) * 100;
        }

        // the bars color follows the city's score group
        let barColor = "bg-border";
        if (city.personalScore != null) {
            if (city.personalScore >= 70) {
                barColor = "bg-success";
            } else if (city.personalScore >= 50) {
                barColor = "bg-warning";
            } else {
                barColor = "bg-danger";
            }
        }

        leftOverBars.push(
            <div key={loaded[i].id} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-sm">
                    <span className="font-medium">{city.location.city}</span>
                    <span className={`font-semibold ${left != null && left < 0 ? "text-danger" : ""}`}>
                        {left != null ? formatDollar(left) : "—"}
                    </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-bg">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${width}%` }} />
                </div>
            </div>
        );
    }

    // takeaways data

    // the best fit city
    const best = canCompare && scoredCount >= 2 ? results[bestId] : null;
    const bestFigures = best ? monthlyFigures(best) : null;
    const bestStyle = best ? scoreStyle(best.personalScore) : null;

    // the runner-up
    let runnerUp = null;
    let nextBestLeft = null;
    let nextBestLeftName = null;
    for (let i = 0; i < loaded.length; i++) {
        if (!best || loaded[i].id === bestId) {
            continue;
        }
        const city = loaded[i].city;
        if (city.personalScore != null && (runnerUp == null || city.personalScore > runnerUp.personalScore)) {
            runnerUp = city;
        }
        const left = monthlyFigures(city).leftOver;
        if (left != null && (nextBestLeft == null || left > nextBestLeft)) {
            nextBestLeft = left;
            nextBestLeftName = city.location.city;
        }
    }

    // how many cost categories the best fit is the cheapest in
    let cheapestCount = 0;
    let comparedCount = 0;
    for (let c = 0; c < categories.length && best; c++) {
        const bestValue = best.breakdown ? amountFor(best.breakdown, categories[c].key) : null;
        if (!bestValue) {
            continue;
        }
        let isCheapest = true;
        let othersWithValue = 0;
        for (let i = 0; i < loaded.length; i++) {
            if (loaded[i].id === bestId) {
                continue;
            }
            const other = loaded[i].city.breakdown ? amountFor(loaded[i].city.breakdown, categories[c].key) : null;
            if (other) {
                othersWithValue += 1;
                if (other < bestValue) {
                    isCheapest = false;
                }
            }
        }
        // only count categories where there's something to compare against
        if (othersWithValue > 0) {
            comparedCount += 1;
            if (isCheapest) {
                cheapestCount += 1;
            }
        }
    }

    // the best fit's rent, and what share of your monthly income it would take
    const bestRent = best && best.breakdown ? amountFor(best.breakdown, "housing") : null;
    const bestRentShare = bestRent && bestFigures.monthlySalary
        ? Math.round((bestRent / bestFigures.monthlySalary) * 100)
        : null;

    // statements for the takeaways section
    const scoreReason =
        best && runnerUp ? (
            <li className="flex gap-2">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>
                    {best.personalScore > runnerUp.personalScore
                        ? <>The highest score, <span className="font-semibold text-text-primary">{best.personalScore - runnerUp.personalScore} points</span> ahead of {runnerUp.location.city}.</>
                        : <>Tied for the highest score with {runnerUp.location.city}, and slightly more room in your budget.</>}
                </span>
            </li>
        ) : null;

    const leftOverReason =
        best && bestFigures.leftOver != null ? (
            <li className="flex gap-2">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>
                    {bestFigures.leftOver >= 0
                        ? <>Leaves you <span className="font-semibold text-text-primary">{formatDollar(bestFigures.leftOver)}</span> each month after the basics</>
                        : <>Comes the closest to covering the basics</>}
                    {nextBestLeft != null && bestFigures.leftOver > nextBestLeft
                        ? <>, {formatDollar(bestFigures.leftOver - nextBestLeft)} more than {nextBestLeftName}.</>
                        : <>.</>}
                </span>
            </li>
        ) : null;

    const coverageReason =
        best && best.personalCoverage != null ? (
            <li className="flex gap-2">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>
                    Your income covers <span className="font-semibold text-text-primary">{best.personalCoverage.toFixed(2)}×</span> its budget
                    {best.personalCoverage >= 2 ? ", with plenty of room to save." : best.personalCoverage >= 1 ? "." : ", which is short of the full budget."}
                </span>
            </li>
        ) : null;

    const categoryReason =
        best && cheapestCount > 2 ? (
            <li className="flex gap-2">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>
                    The cheapest in <span className="font-semibold text-text-primary">{cheapestCount} of {comparedCount}</span> cost {comparedCount === 1 ? "category" : "categories"}.
                </span>
            </li>
        ) : null;

    const rentReason =
        best && bestRentShare != null ? (
            <li className="flex gap-2">
                {bestRentShare <= 30
                    ? <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    : <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />}
                <span>
                    Rent of <span className="font-semibold text-text-primary">{formatDollar(bestRent)}</span> is {bestRentShare}% of your income,
                    {bestRentShare <= 30 ? " within" : " above"} the common 30% guideline.
                </span>
            </li>
        ) : null;

    // a wanring when even the best fit isn't comfortable
    const caveat =
        best && best.personalScore < 50 ? (
            <p className="mt-4 flex gap-2 rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger">
                <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                Even your best fit is below budget for your income. Browse for more affordable cities nearby.
            </p>
        ) : best && best.personalScore < 70 ? (
            <p className="mt-4 flex gap-2 rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning!">
                <TriangleAlert className="h-4 w-4 shrink-0 " aria-hidden="true" />
                Your best fit covers the basics, but leaves less room for savings and extras.
            </p>
        ) : null;

    let household = null;
    let yearlySalary = null;
    for (let i = 0; i < loaded.length; i++) {
        if (loaded[i].city.breakdown && household == null) {
            household = loaded[i].city.breakdown.household;
        }
        if (loaded[i].city.personalSalary != null && yearlySalary == null) {
            yearlySalary = loaded[i].city.personalSalary;
        }
    }

    return (
        <div className="bg-bg px-6 py-12 min-h-screen">

            <div className="mx-auto max-w-7xl">
                <header className="flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <p className="uppercase-label">
                            Compare Cities
                        </p>
                        <h1 className="mt-2">Find Your Best Fit</h1>

                    </div>

                </header>


                {/* who the scores are for: the space is always there, so the cards never move */}
                <div className="mb-10 mt-2 flex min-h-8 flex-wrap items-center gap-2  text-text-secondary">
                    {(household || yearlySalary) ? (
                        <>
                            <span className="">Comparing for</span>
                            {household && (
                                <span className="rounded-full border border-border bg-white px-3 py-1 font-medium text-text-primary">
                                    {formatHousehold(household)}
                                </span>
                            )}
                            {yearlySalary != null && (
                                <span className="rounded-full border border-border bg-white px-3 py-1 font-medium text-text-primary">
                                    {formatDollar(yearlySalary)} / year
                                </span>
                            )}
                            <Link to="/profile" className="font-medium text-primary"><Pencil className="h-4 w-4 transition duration-300 ease-in-out hover:text-secondary"/></Link>
                        </>
                    ) : (
                        <>
                            <p className="mt-2">Add up to 4 cities to see how far your budget goes for each.</p>

                        </>
                    )
                    }
                </div>



                {/* shown if a city failed to load */}
                {error && <p className="mb-4 text-sm text-danger">{error}</p>}

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {cards}
                </div>



                {/* monthly costs table: placeholder until there are two cities */}
                <div className="mt-6 flex min-h-[200px] md:min-h-[420px] flex-col rounded-xl border border-border bg-white p-4 sm:p-6">
                    <span className="flex items-baseline gap-2">
                            <ArrowLeftRight className="h-6 w-6 shrink-0 translate-y-1 text-text-primary" />
                        <h3 className="mb-1">Breakdown by Category</h3>
                        </span>
                    <p className="mb-4 text-xs text-text-secondary">
                        Monthly costs comparison for same household size.
                    </p>

                    {canCompare ? (
                        // one table at every size; it scrolls sideways if it's ever too wide for the screen
                        <div className="overflow-x-auto">
                            <div style={tableMinWidth}>
                                <div className="grid gap-2 pb-2 text-xs text-text-secondary sm:gap-3" style={columns}>
                                    <span>Category</span>
                                    {headerCells}
                                </div>
                                {costRows}
                                <div className="grid gap-2 border-t border-text-secondary/30 pt-3 text-xs font-semibold sm:gap-3 sm:text-sm" style={columns}>
                                    <span>Total</span>
                                    {totalCells}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-1 items-center justify-center text-center">
                            <p className="text-sm ">
                                Add at least two cities to compare their monthly costs.
                            </p>
                        </div>

                    )}
                </div>

                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                    {/* left over each month */}
                    <div className=" rounded-xl border border-border bg-white p-4 sm:p-6">
                        <span className="flex items-baseline gap-2">
                            <PiggyBank className="h-6 w-6 shrink-0 translate-y-1 text-text-primary" />
                            <h3 className="mb-1">What's Left Over</h3>
                        </span>
                        <p className="mb-4 text-xs ">
                            Your monthly income minus each city's budget.
                        </p>
                        {canCompare ? (
                            <div className="flex flex-col gap-4">
                                {leftOverBars}
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                {/* empty bars in the same shape */}
                                <div className="flex flex-col gap-1.5">
                                    <div className="h-4 w-24 rounded bg-bg" />
                                    <div className="h-3 rounded-full bg-bg" />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <div className="h-4 w-20 rounded bg-bg" />
                                    <div className="h-3 rounded-full bg-bg" />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                    <div className="h-4 w-28 rounded bg-bg" />
                                    <div className="h-3 rounded-full bg-bg" />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* takeaways: the best fit city, and why */}
                    <div className=" rounded-xl border border-border bg-white p-4 sm:p-6">
                        <span className="flex items-baseline gap-2">
                            <Lightbulb className="h-6 w-6 shrink-0 translate-y-1 text-text-primary" />
                        <h3 className="mb-1">Takeaways</h3>

                        </span>
                        {best ? (
                            <>
                                {/* the best fit, big */}
                                <div className="mt-1 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
                                    <div className="min-w-0">
                                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                                            <Sparkles className="h-3 w-3" aria-hidden="true" /> Your best fit
                                        </span>
                                        <p className="text-2xl font-bold text-text-primary sm:text-3xl">
                                            {best.location.city}, {best.location.state}
                                        </p>
                                    </div>
                                    <div className="flex items-baseline gap-2">
                                        <span className={`text-4xl font-bold leading-none ${bestStyle.text}`}>{best.personalScore}</span>
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${bestStyle.pill}`}>{bestStyle.label}</span>
                                    </div>
                                </div>

                                {/* why it's the best fit */}
                                <p className="mt-4 mb-2 text-xs">Why it's your best fit:</p>
                                <ul className="flex flex-col gap-2.5 text-sm leading-relaxed text-text-secondary">
                                    {scoreReason}
                                    {leftOverReason}
                                    {coverageReason}
                                    {categoryReason}
                                    {rentReason}
                                </ul>

                                {caveat}
                            </>
                        ) : (
                            <p className="text-xs ">
                                {canCompare
                                    ? "There isn't enough data to score these cities, so a best fit can't be picked yet."
                                    : "Once you've added two or more cities, you'll see which one fits you best and why."}
                            </p>
                        )}
                    </div>
                </div>

                <p className="mt-6 text-center text-xs">
                    Sources: U.S. Census Bureau ACS 2020–2024, Economic Policy Institute Family Budget Calculator.
                </p>
            </div>
        </div>
    );
}

export default CompareCities;