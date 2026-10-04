import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCityCosts } from "../utils/api";

import Loader from "../components/Loader.jsx";
import CoverageBar from "../components/CoverageBar.jsx";
import ScoreLegend from "../components/ScoreLegend.jsx";
import CityBreakdown from "../components/CityBreakdown.jsx";
import BarChart from "../components/BarChart";
import { formatRPP, formatDollar, formatPercent } from "../utils/formatters";

import {
    TrendingUp,
    TrendingUpDown,
    TrendingDown,
    MapPin,
    BuildingComplex,
    Houses,
    Info
} from "lucide-react";

function scoreColor(score) {
    if (score) {
        if (score <= 50) {
            return "bg-danger/15 text-danger";
        }
        if (score <= 75) {
            return "bg-warning/15 text-warning";
        } else {
            return "bg-success/15 text-success";
        }
    } else {
        return "bg-bg text-text-secondary";
    }
}

function scoreIcon(score) {
    if (score == null) {
        return null;
    }

    if (score <= 50) {
        return <TrendingDown className="h-5 w-5" />;
    }

    if (score <= 75) {
        return <TrendingUpDown className="h-5 w-5" />;
    }

    return <TrendingUp className="h-5 w-5" />;
}

function ViewDetails() {
    // the place id comes from the url, like /city/1278275
    const { placeId } = useParams();

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showScoreLegend, setShowScoreLegend] = useState(false);

    // fetch whenever the id in the url changes,
    // so switching cities from this page reloads the data
    useEffect(() => {
        async function load() {
            setLoading(true);
            setError(null);

            try {
                setResults(await getCityCosts(placeId));
            } catch (e) {
                console.error(e);
                setError("Couldn't load data for that city.");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [placeId]);

    if (loading) {
        return (
            <div className="bg-bg px-6 py-12">
                <Loader />
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-bg px-6 py-12">
                <p className="mx-auto max-w-3xl text-danger">{error}</p>
            </div>
        );
    }

    return (
        <div className="bg-bg px-6 py-12">

            {/* header */}
            <div className="mx-auto max-w-7xl pb-6">
                <div className="flex flex-wrap items-baseline gap-2">
                    <h1 className="flex flex-wrap items-baseline gap-2">
                        <MapPin />
                        {results.location.city}, {results.location.state}
                    </h1>

                    <p className="pl-8 text-sm text-text-secondary lg:pl-4">
                        {results.breakdown?.county.name}
                        {results.location.metro &&
                            ` - ${results.location.metro} metro`}
                    </p>
                </div>

                {results.personalScore && (
                    <p className="ml-8 mt-2 text-text-secondary">
                        Your income covers{" "}
                        {(results.personalScore / 50).toFixed(1)}&times; a
                        modest budget here.
                    </p>
                )}
            </div>

            <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-3">

                {/* main column */}
                <div className="grid content-start gap-6 xl:col-span-2">

                    <CityBreakdown breakdown={results.breakdown} />

                    {/* census figures, measured for this city */}
                    <div className="grid grid-cols-1 rounded-xl border border-border bg-white p-6">

                        <span className="flex items-baseline gap-2">
                            <Houses className="translate-y-1 text-text-primary" />
                            <h3 className="mb-1">Housing &amp; Income</h3>
                        </span>

                        <p className="mb-5 text-xs text-text-secondary">
                            Census ACS 2020-2024 data
                        </p>

                        <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                            <div className="flex items-baseline justify-between border-b border-border pb-2">
                                <span className="text-sm text-text-secondary">
                                    Median rent
                                </span>
                                <span className="font-medium text-text-primary">
                                    {formatDollar(results.housing.medianRent)}
                                </span>
                            </div>

                            <div className="flex items-baseline justify-between border-b border-border pb-2">
                                <span className="text-sm text-text-secondary">
                                    Median income
                                </span>
                                <span className="font-medium text-text-primary">
                                    {formatDollar(results.housing.medianIncome)}
                                </span>
                            </div>

                            <div className="flex items-baseline justify-between border-b border-border pb-2">
                                <span className="text-sm text-text-secondary">
                                    Median home value
                                </span>
                                <span className="font-medium text-text-primary">
                                    {formatDollar(
                                        results.housing.medianHomeValue
                                    )}
                                </span>
                            </div>

                            <div className="flex items-baseline justify-between border-b border-border pb-2">
                                <span className="text-sm text-text-secondary">
                                    Rent as % of income
                                </span>
                                <span
                                    className={`font-medium ${
                                        formatPercent(
                                            results.housing.rentPercentIncome
                                        ).color
                                    }`}
                                >
                                    {
                                        formatPercent(
                                            results.housing.rentPercentIncome
                                        ).percent
                                    }
                                </span>
                            </div>
                        </div>
                    </div>

                    <BarChart results={results} />
                </div>

                {/* sidebar */}
                <div className="grid content-start gap-6">

                    <div className="rounded-xl border border-border bg-white p-6 ">
                        <span className="flex items-baseline gap-2">
                            <button
                                type="button"
                                onClick={() => setShowScoreLegend(true)}
                                aria-label="What does this score mean?"
                                className="cursor-pointer text-text-secondary hover:text-text-primary">

                                <Info className="translate-y-1 text-text-primary" />

                            </button>
                            <h3 className="mb-1">Your Score</h3>
                        </span>

                        <span
                            className={`mt-4 mb-2 flex items-center justify-center gap-2 bg-white! text-4xl font-medium ${scoreColor(
                                results.personalScore
                            )}`}
                        >
                            {scoreIcon(results.personalScore)}
                            {results.personalScore ??
                                "sign in to see your score"}
                        </span>

                        <CoverageBar score={results.personalScore} />

                        <ScoreLegend open={showScoreLegend} onClose={() => setShowScoreLegend(false)}/>
                    </div>

                    {/* bea price level for the whole metro */}
                    <div className="rounded-xl border border-border bg-white p-6">
                        <span className="flex items-baseline gap-2">
                            <BuildingComplex className="translate-y-1 text-text-primary" />
                            <h3>{results.location.metro}</h3>
                        </span>

                        <p className="mb-4 text-xs text-text-secondary">
                            Metro price level - BEA 2024
                        </p>

                        <div className="flex items-baseline gap-2">
                            <h3
                                className={
                                    formatRPP(results.priceParities.allItems)
                                        .color
                                }
                            >
                                {
                                    formatRPP(results.priceParities.allItems)
                                        .percent
                                }
                            </h3>
                            <p className="text-sm text-text-secondary">
                                {
                                    formatRPP(results.priceParities.allItems)
                                        .direction
                                }
                            </p>
                        </div>

                        <p className="mt-3 text-xs text-text-secondary">
                            Covers goods, housing, utilities, and services
                            across the whole metro area.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ViewDetails;