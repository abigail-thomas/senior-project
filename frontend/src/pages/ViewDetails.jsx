import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCityCosts } from "../utils/api";

import Loader from "../components/Loader.jsx";
import CoverageBar from "../components/CoverageBar.jsx";
import ScoreLegend from "../components/ScoreLegend.jsx";
import CityBreakdown from "../components/CityBreakdown.jsx";
import { formatRPP, formatDollar, formatPercent } from "../utils/formatters";

import { TrendingUp, TrendingUpDown, TrendingDown, MapPin } from "lucide-react";

function scoreColor(score) {
    if (score) {
        if (score <= 50) {
            return "bg-danger/15 text-danger"
        }
        if (score <= 75) {
            return "bg-warning/15 text-warning"
        }
        else {
            return "bg-success/15 text-success"
        }
    }
    else {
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
            <main className="min-h-screen bg-bg px-6 py-12">
                <Loader />
            </main>
        );
    }

    if (error) {
        return (
            <main className="min-h-screen bg-bg px-6 py-12">
                <p className="mx-auto max-w-3xl text-danger">{error}</p>
            </main>
        );
    }

    return (
        <div className="min-h-screen  px-6 py-12">
            <div className="mx-auto max-w-6xl">
                <div className="flex flex-wrap  items-baseline gap-2">
                    <h1 className="flex flex-wrap items-baseline gap-2">
                        <MapPin/>
                        {results.location.city}, {results.location.state}
                    </h1>

                    <p className="text-sm lg:pl-4 pl-8 ">
                        {results.breakdown?.county.name} {results.location.metro && ` · ${results.location.metro} metro`}
                    </p>
                </div>

                {results.personalScore && (
                    <p className="mt-2 ml-8">
                        Your income covers {(results.personalScore / 50).toFixed(1)}&times; a modest budget here.
                    </p>
                )}
            </div>

            <div className="my-8 mx-auto grid gap-6 xl:grid-cols-5 max-w-6xl">
                <div className="grid xl:col-span-3 gap-6">
                    <CityBreakdown breakdown={results.breakdown} />


                    <div className="rounded-xl border border-border bg-white p-6 ">
                        <h3 className="">Housing &amp; Income</h3>
                        <p className="text-xs">Census ACS 2020-2024 data</p>

                        <div className="m-2 p-2 grid md:grid-cols-3 grid-cols-2 gap-6">
                            <div className="card border p-4">
                                <p className="text-sm! ">Median Rent</p>
                                <h3>{formatDollar(results.housing.medianRent)}</h3>
                            </div>
                            <div className="card border p-3 ">
                                <p className="text-sm!">Median Income</p>
                                <h3>{formatDollar(results.housing.medianIncome)}</h3>
                            </div>

                            <div className="card border p-3 ">
                                <p className="text-sm! ">Median Home Value</p>
                                <h3>{formatDollar(results.housing.medianHomeValue)}</h3>
                            </div>
                            <div className="card border p-3 ">
                                <p className="text-sm! ">Rent as % of Income</p>
                                <h3 className={formatPercent(results.housing.rentPercentIncome).color}>
                                    {formatPercent(results.housing.rentPercentIncome).percent}
                                </h3>
                            </div>


                        </div>
                    </div>


                </div>

                <div className="grid content-start xl:col-span-2 gap-6">
                    <div className="rounded-xl border border-border bg-white p-6 text-center">
                        <p className="text-xs ">Your score</p>

                        <span className={`my-2 flex items-center justify-center gap-2 text-4xl font-medium bg-white! ${scoreColor(results.personalScore)}`}>
                        {scoreIcon(results.personalScore)}
                            {results.personalScore ?? "sign in to see your score"}
                    </span>

                        <CoverageBar score={results.personalScore} />
                    </div>
                    <div className="bg-white border rounded-xl border-border p-6">
                        <ScoreLegend />

                    </div>

                    <div className="rounded-xl border border-border bg-white p-6">
                        <h3>{results.location.metro}</h3>
                        <p className="mb-4 text-xs text-text-secondary">
                            Metro price level &middot; BEA 2024
                        </p>

                        <div className="flex items-baseline gap-2">
                            <h3 className={formatRPP(results.priceParities.allItems).color}>
                                {formatRPP(results.priceParities.allItems).percent}
                            </h3>
                            <p className="text-sm text-text-secondary">
                                {formatRPP(results.priceParities.allItems).direction}
                            </p>
                        </div>

                        <p className="mt-3 text-xs text-text-secondary">
                            Covers goods, housing, utilities, and services across the whole metro area.
                        </p>
                    </div>

                </div>

            </div>


        </div>
    );
}

export default ViewDetails;