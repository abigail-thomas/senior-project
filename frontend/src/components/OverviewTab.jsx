import {useEffect, useState} from "react";
import { useParams } from "react-router-dom";

import CoverageBar from "./CoverageBar.jsx";
import ScoreLegend from "./ScoreLegend.jsx";
import CityBreakdown from "./CityBreakdown.jsx";
import BarChart from "./BarChart.jsx";
import { formatRPP, formatDollar, formatPercent, scoreColor } from "../utils/formatters";


import EmptyState from "./EmptyState.jsx";
import {
    TrendingUp,
    TrendingUpDown,
    TrendingDown,
    MapPin,
    BuildingComplex,
    Houses,
    Info,
    Gauge,
    House,
    MessageCircleWarning ,
} from "lucide-react";

import {getCityCosts} from "../utils/api.js";
import Loader from "./Loader.jsx";


function scoreIcon(score) {
    if (score == null) {
        return null;
    }

    if (score <= 50) {
        return <TrendingDown className="h-5 w-5" />;
    }

    if (score <= 70) {
        return <TrendingUpDown className="h-5 w-5" />;
    }

    return <TrendingUp className="h-5 w-5" />;
}

function OverviewTab() {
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

    // does this city have ANY Census housing/income numbers?
    const housing = results.housing;
    const hasCensusData =
        housing.medianRent != null ||
        housing.medianIncome != null ||
        housing.medianHomeValue != null ||
        housing.rentPercentIncome != null;

    return (
        <div className="">


            <div className="mx-auto grid max-w-7xl gap-4 xl:grid-cols-3 sm:grid-cols-2">

                {/* main column */}
                <div className="grid min-w-0 gap-4 lg:col-span-2">

                    <CityBreakdown breakdown={results.breakdown} />

                    {/* census figures, measured for this city */}
                    <div className="flex flex-col rounded-xl border border-border bg-white p-4 sm:p-6">
                        {/* the heading always shows */}
                        <span className="flex items-baseline gap-2">
                            <House className="h-6 w-6 translate-y-1 text-text-primary" />
                            <h3 className="mb-1">Housing & Income</h3>
                        </span>
                        <p className="text-xs text-text-secondary">Census ACS 2020–2024 data</p>

                        {hasCensusData ? (
                            // at least one number: show the rows, with "Not published" for any missing one
                            <div className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                                <div className="flex justify-between border-b border-border py-3 text-sm">
                                    <span className="text-text-secondary">Median rent</span>
                                    {housing.medianRent != null ? (
                                        <span className="font-medium">{formatDollar(housing.medianRent)}</span>
                                    ) : (
                                        <span className="text-xs text-text-secondary">Not published</span>
                                    )}
                                </div>

                                <div className="flex justify-between border-b border-border py-3 text-sm">
                                    <span className="text-text-secondary">Median income</span>
                                    {housing.medianIncome != null ? (
                                        <span className="font-medium">{formatDollar(housing.medianIncome)}</span>
                                    ) : (
                                        <span className="text-xs text-text-secondary">Not published</span>
                                    )}
                                </div>

                                <div className="flex justify-between border-b border-border py-3 text-sm">
                                    <span className="text-text-secondary">Median home value</span>
                                    {housing.medianHomeValue != null ? (
                                        <span className="font-medium">{formatDollar(housing.medianHomeValue)}</span>
                                    ) : (
                                        <span className="text-xs text-text-secondary">Not published</span>
                                    )}
                                </div>

                                <div className="flex justify-between border-b border-border py-3 text-sm">
                                    <span className="text-text-secondary">Rent as % of income</span>
                                    {housing.rentPercentIncome != null ? (
                                        <span className="font-medium">{housing.rentPercentIncome}%</span>
                                    ) : (
                                        <span className="text-xs text-text-secondary">Not published</span>
                                    )}
                                </div>
                            </div>
                        ) : (
                            // no numbers at all: one friendly message instead of four blanks
                            <EmptyState
                                icon={<MessageCircleWarning   className="h-6 w-6" aria-hidden="true" />}
                                title="No Census data for this place"
                                message={`The Census Bureau doesn't publish housing and income figures for places as small as ${results.location.city}.`}
                            />
                        )}
                    </div>
                </div>

                {/* sidebar */}
                <div className="grid gap-4">

                    <div className="rounded-xl border border-border bg-white px-4 pt-4 sm:px-6 sm:pt-6 ">
                        <span className="flex items-baseline gap-2">
                            <button
                                type="button"
                                onClick={() => setShowScoreLegend(true)}
                                aria-label="What does this score mean?"
                                className="cursor-pointertext-text-primary">

                                <Info className="h-6 w-6 translate-y-1" />

                            </button>
                            <h3 className="">Affordability Score</h3>
                        </span>

                        {results.personalScore != null ? (
                            <>
                                 <span
                                     className={` mt-4 flex items-center justify-center gap-2 bg-white! text-5xl font-medium ${scoreColor(
                                         results.personalScore
                                     )}`}
                                 >

                            {scoreIcon(results.personalScore)}
                                     <span className="mr-8">
                                {results.personalScore ??
                                    "sign in to see your score"}
                            </span>

                        </span>

                                <CoverageBar score={results.personalScore}/>

                                <ScoreLegend open={showScoreLegend} onClose={() => setShowScoreLegend(false)}/>
                            </>
                        ) : (
                            <EmptyState
                                icon={<MessageCircleWarning   className="h-6 w-6" aria-hidden="true" />}
                                title="Score unavailable"
                                message={`There isn't enough housing or budget data for ${results.location.city} to calculate a score.`}
                            />
                        )}


                    </div>

                    {/* bea price level for the whole metro */}

                    <div className="rounded-xl border border-border bg-white p-4 sm:p-6">


                        { results.priceParities.allItems && (

                            <>
                                <span className="flex items-baseline gap-2">
                                    <BuildingComplex className="h-6 w-6 translate-y-1 text-text-primary" />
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
                                <div className="mt-5 grid gap-2 border-t border-border pt-4">
                                    {[
                                        ["Housing", results.priceParities.housing],
                                        ["Goods", results.priceParities.goods],
                                        ["Utilities", results.priceParities.utilities],
                                        ["Services", results.priceParities.otherServices],
                                    ].map(([label, value]) => (
                                        <div key={label} className="flex items-baseline justify-between text-sm">
                                            <span className="text-text-secondary">{label}</span>

                                            <span className={formatRPP(value).color}>
                                    {formatRPP(value).percent}{" "}
                                                <span className="text-xs text-text-secondary">
                                        {value < 100 ? "below" : "above"}
                                    </span>
                                </span>
                                        </div>
                                    ))}
                                </div>
                            </>


                        )}

                        { !results.priceParities.allItems && (
                            <>

                                <EmptyState
                                    icon={<MessageCircleWarning
                                        className="h-6 w-6" aria-hidden="true" />}
                                    title="Metro prices unavailable"
                                    message={`There isn't enough metropolitan data for ${results.location.city} to compare to national average.`}
                                />                            </>

                        )}

                    </div>






                </div>
            </div>
        </div>
    );
}

export default OverviewTab;