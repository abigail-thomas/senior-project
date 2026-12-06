import {useEffect, useState} from "react";
import { useParams } from "react-router-dom";

import CoverageBar from "./CoverageBar.jsx";
import ScoreLegend from "./ScoreLegend.jsx";
import CityBreakdown from "./CityBreakdown.jsx";
import BarChart from "./BarChart.jsx";
import HometownCompare from "../components/HometownCompare.jsx";
import HometownScore from "./HometownScore.jsx";
import { formatRPP, formatDollar, formatPercent } from "../utils/formatters";
import HeatMap from "./HeatMap.jsx";

import TopCities from "./TopCities.jsx";

import {
    TrendingUp,
    TrendingUpDown,
    TrendingDown, BuildingComplex,
    Scale,
    MapPlus, ArrowLeftRight,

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

    if (score <= 75) {
        return <TrendingUpDown className="h-5 w-5" />;
    }

    return <TrendingUp className="h-5 w-5" />;
}

function ComparisonTab() {
    // the place id comes from the url, like /city/1278275
    const { placeId } = useParams();

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showScoreLegend, setShowScoreLegend] = useState(false);


    console.log("results: ", results)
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
        <div className=" mx-auto grid max-w-7xl gap-4 xl:grid-cols-3 grid-cols-1">

            {/* left side */}
            <div className="contents xl:flex xl:min-w-0 xl:flex-col xl:gap-4">

                    <div className="order-1 bg-white rounded-xl border-border border p-4 sm:p-6">
                <span className=" flex items-baseline gap-2">
                    <Scale className="h-6 w-6 translate-y-1 text-text-primary" />
                    <h3>Score Insights</h3>
                </span>

                        <HometownScore results={results}/>

                    </div>

                    <div className="order-2">
                        <BarChart results={results} />

                    </div>

                    <div className="order-4 flex flex-col xl:flex-1">
                        <TopCities placeId={placeId} />

                    </div>


            </div>


            {/* right side */}
            <div className="contents xl:col-span-2 xl:flex xl:min-w-0 xl:flex-col xl:gap-4">
                <div className="order-3 rounded-xl border border-border bg-white p-4 sm:p-6">
                    {results.location.placeId === results.hometown.place_ID ? (
                        <h3>This is your hometown.</h3>
                    ) : (
                        <HometownCompare results={results} />

                    )}
                </div>
                <div className="order-5 flex flex-col rounded-xl border border-border bg-white p-4 sm:p-6 xl:flex-1">                    <span className="flex items-baseline gap-2">
                        <MapPlus className="h-6 w-6 translate-y-1 text-text-primary"/>
                        <h3 className="mb-1">Compare to Nearby Cities</h3>
                    </span>
                    <HeatMap placeId={placeId} className=""/>

                </div>



            </div>
        </div>
    );
}

export default ComparisonTab;