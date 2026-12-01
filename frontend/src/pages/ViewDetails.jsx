import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { getCityCosts } from "../utils/api";
import useFavorites from "../hooks/useFavorites";

import Loader from "../components/Loader.jsx";
import { MapPin, Heart, Star } from "lucide-react";

import ReviewsTab from "../components/ReviewsTab.jsx";
import OverviewTab from "../components/OverviewTab.jsx";
import ComparisonTab from "../components/ComparisonTab.jsx"

function ViewDetails() {
    // the place id comes from the url, like /city/1278275
    const { placeId } = useParams();

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();

    const updateAverageRating = useCallback((reviewedPlaceId, averageRating) => {
        setResults(current => {
            if (current?.location.placeId !== reviewedPlaceId || current.location.averageRating === averageRating) return current;
            return { ...current, location: { ...current.location, averageRating } };
        });
    }, []);

    function setActiveTab(tab) {
        const nextParams = new URLSearchParams(searchParams);
        if (tab === "overview") {
            nextParams.delete("tab");
        } else {
            nextParams.set("tab", tab);
        }
        setSearchParams(nextParams, { replace: true });
    }

    const {
        favorites,
        loading: favoritesLoading,
        pending,
        error: favoritesError,
        mutationError,
        toggleFavorite,
        token,
    } = useFavorites();

    const isFavorite = favorites.some(
        city => city.place_ID === results?.location.placeId
    );

    function handleFavorite() {
        toggleFavorite({
            place_ID: results.location.placeId,
            name: results.location.city,
            state: results.location.state,
        });
    }

    const hometown = results?.hometown ?? null;

    const hometownID = results?.hometown?.place_ID ?? null;
    const searchedCityID = results?.location?.placeId ?? null;
    const canCompare = hometownID && searchedCityID && hometownID !== searchedCityID;
    const requestedTab = searchParams.get("tab");
    const activeTab = requestedTab === "reviews" || (requestedTab === "comparison" && canCompare)
        ? requestedTab
        : "overview";

    console.log("Results:", results);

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
            <div className="bg-bg px-6 py-12 min-h-screen">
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
            <div className="mx-auto max-w-7xl pb-10">
                <div className="flex items-start justify-between gap-3 sm:gap-6">
                    <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-2">
                            <MapPin
                                className="mt-1.5 h-6 w-6 shrink-0"
                                aria-hidden="true"
                            />
                            <h1 className="min-w-0 break-words text-3xl!">
                                {results.location.city}, {results.location.state}
                            </h1>
                        </div>


                    </div>

                    <div className="flex justify-center items-center gap-2">
                        <span className="text-xs hidden md:block">
                            {isFavorite ? "Remove from Favorites?" : "Add to Favorites?"}
                        </span>
                        <button
                            type="button"
                            onClick={handleFavorite}
                            disabled={
                                !token ||
                                favoritesLoading ||
                                pending ||
                                Boolean(favoritesError)
                            }
                            aria-pressed={isFavorite}
                            aria-busy={favoritesLoading || pending}
                            aria-label={`${isFavorite ? "Remove" : "Add"} ${results.location.city} ${isFavorite ? "from" : "to"} favorites`}
                            title={
                                token
                                    ? "Toggle favorite city"
                                    : "Sign in to save favorite cities"
                            }
                            className="shrink-0 rounded-full p-3 text-danger transition duration-200 hover:bg-danger/10 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                            <Heart className="h-6 w-6"
                                fill={isFavorite ? "currentColor" : "none"}
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </div>

                {/* row 2: county and metro */}
                <p className="pl-8 text-sm text-text-primary!">
                    <span className="block sm:inline">
                        {results.breakdown?.county?.name}
                    </span>

                    {results.location.metro && (
                        <>
                            {/* the separator only appears when both are on one line */}
                            <span className="hidden sm:inline"> - </span>

                            {/* "…" only if it's too long even at full width */}
                            <span
                                className="block truncate sm:inline sm:overflow-visible sm:whitespace-normal"
                                title={`${results.location.metro} metro`}
                            >
                                {results.location.metro} metro
                            </span>
                        </>
                    )}
                </p>

                {/* row 3: population */}
                {results.location.population != null && (
                    <p className="pl-8 text-xs text-text-secondary">
                        Population: {Math.round(results.location.population).toLocaleString()}
                    </p>
                )}

                {Number.isFinite(results.location.averageRating) && (
                    <p className="mt-1 flex items-center gap-1.5 pl-8 text-xs text-text-secondary">
                        <Star className="h-4 w-4 shrink-0 fill-warning text-warning" aria-hidden="true" />
                        Average Review Rating: {results.location.averageRating.toFixed(1)}
                    </p>
                )}

                {(favoritesError || mutationError) && (
                    <p role="alert" className="mt-2 pl-8 text-sm text-danger!">
                        {favoritesError || mutationError}
                    </p>
                )}
            </div>

            { /* tabs */ }
            <div className="mx-auto max-w-7xl mb-6 pl-8 flex gap-4 border-b border-border">
                <button type="button" onClick={() => setActiveTab("overview")}
                        className={`cursor-pointer px-1 pb-1 text-sm font-medium transition duration-200 ease-in-out
                            ${activeTab === "overview"
                            ? "border-b-2 !border-primary text-text-primary"
                            : "border-transparent text-text-secondary hover:text-text-primary"
                        }`}>
                    Overview
                </button>

                {canCompare && (
                    <button type="button" onClick={() => setActiveTab("comparison")}
                            className={`cursor-pointer px-1 pb-1 text-sm font-medium transition duration-200 ease-in-out
                            ${activeTab === "comparison"
                                ? "border-b-2 !border-primary text-text-primary"
                                : "border-transparent text-text-secondary hover:text-text-primary"
                            }`}>
                        Comparison
                    </button>
                )}

                <button type="button" onClick={() => setActiveTab("reviews")}
                        aria-pressed={activeTab === "reviews"}
                        className={`cursor-pointer px-1 pb-1 text-sm font-medium transition duration-200 ease-in-out
                            ${activeTab === "reviews"
                            ? "border-b-2 !border-primary text-text-primary"
                            : "border-transparent text-text-secondary hover:text-text-primary"
                        }`}>
                    Reviews
                </button>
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

                {activeTab === "reviews" && (
                    <ReviewsTab key={placeId} placeId={placeId} cityName={results.location.city}
                        onAverageRatingChange={updateAverageRating} />
                )}
            </div>

        </div>
    );
}

export default ViewDetails;