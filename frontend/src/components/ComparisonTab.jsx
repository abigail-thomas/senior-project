import {useEffect, useState} from "react";
import { useParams } from "react-router-dom";

import CoverageBar from "../Components/CoverageBar.jsx";
import ScoreLegend from "../Components/ScoreLegend.jsx";
import CityBreakdown from "../Components/CityBreakdown.jsx";
import BarChart from "../Components/BarChart";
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

import {getCityCosts} from "../utils/api.js";
import Loader from "./Loader.jsx";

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

function ComparisonTab() {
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
        <div className="bg-bg px-6">

        </div>
    );
}

export default ComparisonTab;