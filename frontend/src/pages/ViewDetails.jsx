import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCityCosts } from "../utils/api";

import Loader from "../components/Loader.jsx";
import { MapPin } from "lucide-react";

import OverviewTab from "../components/OverviewTab.jsx";
import ComparisonTab from "../components/ComparisonTab.jsx"

function ViewDetails() {
    // the place id comes from the url, like /city/1278275
    const { placeId } = useParams();

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    // default tab starts on overview
    // may need to change this later like if a user comes from dashboard
    // and wants to compare, they'd want to be directed right to compare tab maybe
    const [activeTab, setActiveTab] = useState("overview");


    const hometown = results?.hometown ?? null;

    const hometownID = results?.hometown?.place_ID ?? null;
    const searchedCityID = results?.location?.placeId ?? null;

    console.log("Results:", results);
    console.log("Hometown ID:", hometownID);
    console.log("Searched city ID:", searchedCityID);


    // console.log("hometown", hometown.place_ID);
    //console.log("searched city:. ", results.location.placeId);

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
        <div className="bg-bg px-6 py-12 ">

            {/* header */}
            <div className="mx-auto max-w-7xl pb-10">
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
                        {(results.personalScore / 50).toFixed(2)}&times; a
                        modest budget here.
                    </p>
                )}

            </div>

            { /* tabs
            if viewing ur hometown, comparison tab isnt there
            */ }

            <div className="mx-auto max-w-7xl mb-6 pl-8 flex gap-4 border-b border-border">
                <button type="button" onClick={() => setActiveTab("overview")}
                        className={`cursor-pointer px-1 pb-1 text-sm font-medium transition duration-300 ease-in-out
                            ${activeTab === "overview"
                            ? "border-b-2 !border-primary text-text-primary"
                            : "border-transparent text-text-secondary"
                        }`}>
                    Overview
                </button>

                {hometownID && searchedCityID && hometownID !== searchedCityID && (
                    <button type="button" onClick={() => setActiveTab("comparison")}
                            className={`cursor-pointer px-1 pb-1 text-sm font-medium transition duration-300 ease-in-out
                            ${activeTab === "comparison"
                                ? "border-b-2 !border-primary text-text-primary"
                                : "border-transparent text-text-secondary "
                            }`}>
                        Comparison
                    </button>
                )}



            </div>

            <div className="mx-auto max-w-7xl">
                {activeTab === "overview" && <OverviewTab results={results} />}

                {activeTab === "comparison" && (
                    <ComparisonTab
                        current={results}
                        currentPlaceId={placeId}
                        homePlaceId={hometown}
                    />
                )}
            </div>

        </div>
    );
}

export default ViewDetails;