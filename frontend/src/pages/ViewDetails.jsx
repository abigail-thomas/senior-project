import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCityCosts } from "../utils/api";

import Loader from "../components/Loader.jsx";
import CoverageBar from "../components/CoverageBar.jsx";
import ScoreLegend from "../components/ScoreLegend.jsx";

import { TrendingUp, TrendingUpDown, TrendingDown } from "lucide-react";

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
        <div className="min-h-screen  bg-bg px-6 py-12">
            <div className="flex items-center justify-center gap-4
            mt-8 mx-auto  py-4 max-w-xl border-b border-border">
                <h2 className="text-center p-4">
                    {results.location.city}, {results.location.state}
                </h2>

                <span className={`inline-flex items-center gap-2 rounded-xl text-lg font-semibold px-4 py-2 ${scoreColor(results.personalScore)}`}>
                    {scoreIcon(results.personalScore)}
                    {results.personalScore ?? "sign in to see your score"}
                </span>
            </div>

            <CoverageBar score={results.personalScore} />
            <ScoreLegend />
        </div>
    );
}

export default ViewDetails;