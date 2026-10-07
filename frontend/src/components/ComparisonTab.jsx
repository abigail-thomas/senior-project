import { useEffect, useState } from "react";
import { Home, MapPin, Scale, Wallet, TrendingUp, TrendingUpDown, TrendingDown } from "lucide-react";

import Loader from "./Loader.jsx";
import { getCityCosts } from "../utils/api.js";
import { formatDollar } from "../utils/formatters";

function scoreColor(score) {
    if (score == null) return "text-text-secondary";
    if (score < 50) return "text-danger";
    if (score <= 75) return "text-warning";
    return "text-success";
}

function scoreIcon(score) {
    if (score == null) return null;
    if (score < 50) return <TrendingDown className="h-5 w-5" />;
    if (score <= 75) return <TrendingUpDown className="h-5 w-5" />;
    return <TrendingUp className="h-5 w-5" />;
}

// the rows in the comparison table
// better: which direction is good for the user
const ROWS = [
    { label: "Median rent", get: (r) => r.housing.medianRent, format: formatDollar, better: "lower" },
    { label: "Median home value", get: (r) => r.housing.medianHomeValue, format: formatDollar, better: "lower" },
    { label: "Median income", get: (r) => r.housing.medianIncome, format: formatDollar, better: "higher" },
    { label: "Rent as % of income", get: (r) => r.housing.rentPercentIncome, format: (v) => `${Number(v).toFixed(1)}%`, better: "lower" },
    { label: "Price level (100 = U.S. avg)", get: (r) => r.priceParities.allItems, format: (v) => Number(v).toFixed(1), better: "lower" },
];

// percent change going from hometown -> this city
function difference(home, here, better) {
    if (home == null || here == null || Number(home) === 0) {
        return { text: "—", color: "text-text-secondary" };
    }

    const pct = ((here - home) / home) * 100;

    if (Math.abs(pct) < 2) {
        return { text: "About the same", color: "text-text-secondary" };
    }

    const isGood = better === "lower" ? pct < 0 : pct > 0;

    return {
        text: `${pct > 0 ? "+" : ""}${pct.toFixed(0)}%`,
        color: isGood ? "text-success" : "text-danger",
    };
}

function ComparisonTab({ current, currentPlaceId, homePlaceId }) {
    const [home, setHome] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const isHometown = String(homePlaceId) === String(currentPlaceId);

    // fetch the hometown, not the city we're viewing (ViewDetails already has that)
    useEffect(() => {
        if (!homePlaceId || isHometown) {
            setLoading(false);
            return;
        }

        async function load() {
            setLoading(true);
            setError(null);

            try {
                setHome(await getCityCosts(homePlaceId));
            } catch (e) {
                console.error(e);
                setError("Couldn't load your hometown's data.");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [homePlaceId, isHometown]);

    if (!homePlaceId) {
        return (
            <div className="rounded-xl border border-border bg-white p-8 text-center text-text-secondary">
                Add your hometown in your profile to compare it with {current.location.city}.
            </div>
        );
    }

    if (isHometown) {
        return (
            <div className="rounded-xl border border-border bg-white p-8 text-center text-text-secondary">
                This is your hometown. Open another city to compare it.
            </div>
        );
    }

    if (loading) return <Loader />;

    if (error) return <p className="text-danger">{error}</p>;

    const homeName = home.location.city;
    const hereName = current.location.city;

    // what the user's salary would need to be here to buy the same things
    const salary = Number(current.personalSalary);
    const homeRPP = home.priceParities.allItems;
    const hereRPP = current.priceParities.allItems;
    const equivalentSalary = salary && homeRPP && hereRPP ? salary * (hereRPP / homeRPP) : null;

    const scoreDiff =
        home.personalScore != null && current.personalScore != null
            ? current.personalScore - home.personalScore
            : null;

    return (
        <div className="grid gap-4 xl:grid-cols-3">

            {/* main column */}
            <div className="grid content-start gap-4 xl:col-span-2">

                {/* score side by side */}
                <div className="rounded-xl border border-border bg-white p-6">
                    <h3 className="mb-4">Your Score</h3>

                    <div className="grid grid-cols-2 divide-x divide-border text-center">
                        <div className="px-4">
                            <p className="flex items-center justify-center gap-1 text-sm text-text-secondary">
                                <Home className="h-4 w-4" /> {homeName}, {home.location.state}
                            </p>
                            <p className={`mt-2 flex items-center justify-center gap-2 text-5xl font-medium ${scoreColor(home.personalScore)}`}>
                                {scoreIcon(home.personalScore)}
                                {home.personalScore ?? "—"}
                            </p>
                        </div>

                        <div className="px-4">
                            <p className="flex items-center justify-center gap-1 text-sm text-text-secondary">
                                <MapPin className="h-4 w-4" /> {hereName}, {current.location.state}
                            </p>
                            <p className={`mt-2 flex items-center justify-center gap-2 text-5xl font-medium ${scoreColor(current.personalScore)}`}>
                                {scoreIcon(current.personalScore)}
                                {current.personalScore ?? "—"}
                            </p>
                        </div>
                    </div>

                    {scoreDiff != null && (
                        <p className="mt-5 border-t border-border pt-4 text-sm text-text-secondary">
                            {scoreDiff === 0
                                ? `Your score is the same in both cities.`
                                : `Your score is ${Math.abs(scoreDiff)} points ${scoreDiff > 0 ? "higher" : "lower"} in ${hereName} than in ${homeName}.`}
                        </p>
                    )}
                </div>

                {/* side by side table */}
                <div className="rounded-xl border border-border bg-white p-6">
                    <span className="mb-4 flex items-baseline gap-2">
                        <Scale className="translate-y-1 text-text-primary" />
                        <h3>Housing, income &amp; prices</h3>
                    </span>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[28rem] text-sm">
                            <thead>
                            <tr className="border-b border-border text-text-secondary">
                                <th className="pb-2 text-left font-normal"><span className="sr-only">Metric</span></th>
                                <th className="pb-2 text-right font-normal">{homeName}</th>
                                <th className="pb-2 text-right font-normal">{hereName}</th>
                                <th className="pb-2 text-right font-normal">Difference</th>
                            </tr>
                            </thead>
                            <tbody>
                            {ROWS.map((row) => {
                                const h = row.get(home);
                                const c = row.get(current);
                                const diff = difference(h, c, row.better);

                                return (
                                    <tr key={row.label} className="border-b border-border last:border-0">
                                        <th scope="row" className="py-2.5 pr-4 text-left font-normal text-text-secondary">
                                            {row.label}
                                        </th>
                                        <td className="py-2.5 text-right text-text-primary">{h != null ? row.format(h) : "—"}</td>
                                        <td className="py-2.5 text-right text-text-primary">{c != null ? row.format(c) : "—"}</td>
                                        <td className={`py-2.5 text-right font-medium ${diff.color}`}>{diff.text}</td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* sidebar */}
            <div className="grid content-start gap-4">
                {equivalentSalary && (
                    <div className="rounded-xl border border-border bg-white p-6">
                        <span className="flex items-baseline gap-2">
                            <Wallet className="translate-y-1 text-text-primary" />
                            <h3>Equivalent salary</h3>
                        </span>

                        <p className="mt-3 text-sm text-text-secondary">
                            Your {formatDollar(salary)} in {homeName} buys about the same as
                        </p>
                        <p className="mt-1 text-4xl font-medium text-text-primary">
                            {formatDollar(Math.round(equivalentSalary))}
                        </p>
                        <p className="text-sm text-text-secondary">in {hereName}.</p>

                        <p className="mt-4 text-xs text-text-secondary">
                            Based on BEA 2024 metro price levels.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ComparisonTab;