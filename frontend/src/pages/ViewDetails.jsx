import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCityCosts } from "../utils/api";

import Loader from "../components/Loader.jsx";
import CoverageBar from "../components/CoverageBar.jsx";
import ScoreLegend from "../components/ScoreLegend.jsx";
import CityBreakdown from "../components/CityBreakdown.jsx";
import BarChart from "../components/BarChart";
import { formatRPP, formatDollar, formatPercent } from "../utils/formatters";

import {TrendingUp, TrendingUpDown, TrendingDown, MapPin, BuildingComplex, Houses} from "lucide-react";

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
        <div className="min-h-screen px-6 py-12">
            <div className="pb-4 mx-auto max-w-6xl">
                <div className="flex flex-wrap  items-baseline gap-2">
                    <h1 className="flex flex-wrap items-baseline gap-2">
                        <MapPin/>
                        {results.location.city}, {results.location.state}
                    </h1>

                    <p className="text-sm lg:pl-4 pl-8 ">
                        {results.breakdown?.county.name} {results.location.metro && ` - ${results.location.metro} metro`}
                    </p>
                </div>

                {results.personalScore && (
                    <p className="mt-2 ml-8">
                        Your income covers {(results.personalScore / 50).toFixed(1)}&times; a modest budget here.
                    </p>
                )}
            </div>

            <div className="my-8 mx-auto grid gap-2 xl:grid-cols-5 max-w-7xl">
                <div className="grid content-start xl:col-span-3 gap-2">
                    <CityBreakdown breakdown={results.breakdown} />



                    <div className="grid lg:grid-cols-2 gap-2">

                        { /* census results*/}
                        <div className=" rounded-xl border border-border bg-white p-6">
                            <span className="flex gap-2 items-baseline">
                                <Houses className="text-text-primary translate-y-1"/>
                            <h3 className="mb-1">Housing & Income</h3>
                            </span>
                                <p className="mb-4 text-xs text-text-secondary">Census ACS 2020-2024 data</p>

                                <div className="grid gap-x-6 gap-y-3 sm:grid-cols-1">
                                    <div className="flex items-baseline justify-between border-b border-border pb-2">
                                        <span className="text-sm text-text-secondary">Median rent</span>
                                        <span className="font-medium text-text-primary ">{formatDollar(results.housing.medianRent)}</span>
                                    </div>

                                    <div className="flex items-baseline justify-between border-b border-border pb-2">
                                        <span className="text-sm text-text-secondary">Median income</span>
                                        <span className="font-medium text-text-primary ">{formatDollar(results.housing.medianIncome)}</span>
                                    </div>

                                    <div className="flex items-baseline justify-between border-b border-border pb-2">
                                        <span className="text-sm text-text-secondary">Median home value</span>
                                        <span className="font-medium text-text-primary ">{formatDollar(results.housing.medianHomeValue)}</span>
                                    </div>

                                    <div className="flex items-baseline justify-between border-b border-border pb-2">
                                        <span className="text-sm text-text-secondary">Rent as % of income</span>
                                        <span className={`font-medium ${formatPercent(results.housing.rentPercentIncome).color}`}>
                                        {formatPercent(results.housing.rentPercentIncome).percent}
                                    </span>
                                    </div>
                                </div>
                        </div>
                        <BarChart results={results} />




                    </div>



                </div>

                <div className="grid content-start xl:col-span-2 gap-2">
                    <div className=" rounded-xl border border-border bg-white p-5 text-center">
                        <p className="text-xs ">Your score</p>

                        <span className={`my-2 flex items-center justify-center gap-2 text-4xl font-medium bg-white! ${scoreColor(results.personalScore)}`}>
                        {scoreIcon(results.personalScore)}
                            {results.personalScore ?? "sign in to see your score"}
                    </span>

                        <CoverageBar score={results.personalScore} />
                    </div>
                    <div className=" bg-white border rounded-xl border-border p-5">
                        <ScoreLegend />

                    </div>

                    { /* bea all items rpp*/}
                    <div className="  rounded-xl border border-border bg-white p-5">
                        <span className="flex gap-2 items-baseline">
                            <BuildingComplex className="text-text-primary translate-y-1"/>
                            <h3>{results.location.metro}</h3>
                        </span>
                        <p className="mb-4 text-xs ">
                            Metro price level - BEA 2024
                        </p>

                        <div className="flex items-baseline gap-2">
                            <h3 className={formatRPP(results.priceParities.allItems).color}>
                                {formatRPP(results.priceParities.allItems).percent}
                            </h3>
                            <p className="text-sm ">
                                {formatRPP(results.priceParities.allItems).direction}
                            </p>
                        </div>

                        <p className="mt-3 text-xs ">
                            Covers goods, housing, utilities, and services across the whole metro area.
                        </p>
                    </div>



                </div>

            </div>


        </div>
    );
}

export default ViewDetails;