import CitySearchResult from "./CitySearchResult";
import {useEffect, useState} from 'react'
import CityCard from "./CityCard.jsx";
import useFavorites from "../hooks/useFavorites";
import Loader from "./Loader.jsx"
import { getCities, getCityCosts } from "../utils/api";
import { Search } from "lucide-react";


function CityLookup() {

    /* notes:
    - useState is when my component needs to remember something can change,
    it's not a static value, basically a var
    */

    let [query, setQuery] = useState(""); // what the user types to filter the dropdown
    let [cities, setCities] = useState([]); // list of cities from django that user selects from
    let [selectedCity, setSelectedCity] = useState(null); // what the user actually selects
    let [results, setResults] = useState(null);

    // for the loading animation -- add credit in the readme
    let [loading, setLoading] = useState(false);
    let [error, setError] = useState(null);

    const { favorites, loading: favoritesLoading, pending, error: favoritesError, mutationError, toggleFavorite, token } = useFavorites();

    useEffect(() => {
        async function loadCities() {
            setCities(await getCities());
        }
        loadCities();
    }, [])

    {/* filtering the drop down and limiting to top 10 results*/}
    const filteredCities = cities.filter((city) => {
        // strip commas and extra spaces from what the user typed
        const search = query.toLowerCase().replace(/,/g, "").trim();

        // match against "columbia nj" so both parts can be typed
        const full = `${city.name} ${city.state}`.toLowerCase();

        return full.startsWith(search);
    }).slice(0, 10)

    async function handleSubmit(e) {
        e.preventDefault();

        if (!selectedCity) {
            return
        }
        setLoading(true);
        setError(null);
        setResults(null);
        let organized = null;

        // our data is now stored so lookup time is faster and we dont get to see the cool loader
        // so im lowk gonna add time minimum so we can still see the loader
        // set to 3 seconds delay rn
        const start = Date.now();


        /* api fetch in here w {city} and {currency} */
        try {
            organized = await getCityCosts(selectedCity.place_ID);
        } catch (e) {
            setError("Couldn't load data for that city. Try again.");
            console.log(e);
        } finally {
            const elapsed = Date.now() - start;
            if (elapsed < 2000) {
                await new Promise(show_results => setTimeout(show_results, 2000 - elapsed));
            }
            setLoading(false);
            setResults(organized);


        }

        console.log("city: ", selectedCity);
    }


    const isFavorite = results && favorites.some(city => city.place_ID === results.location.placeId);

    function handleFavorite() {
        toggleFavorite({
            place_ID: results.location.placeId,
            name: results.location.city,
            state: results.location.state,
        });
    }


    return (

        <div className={`px-4 bg-bg transition-all duration-300 my-auto ${results || loading ? "py-8" : "py-12"}`}>

            {/* form for cities */}
                <form className="flex xl:max-w-4xl max-w-xl mb-2 p-4 bg-white mx-auto items-center gap-4 rounded-xl border"
                      onSubmit={handleSubmit} action="">

                    <div className="relative flex-1">
                    {/* the city searching*/}
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setSelectedCity(null)}}
                        placeholder="Enter city"
                        required
                        className="w-full px-4 py-3"
                    />

                    {/* city dropdown */}
                    {query && !selectedCity && (
                        <div className="absolute mt-3 top-full z-100 w-full bg-white rounded-xl shadow-lg border">
                            {filteredCities.length > 0 ? (
                                filteredCities.map((city) => (
                                    <button
                                        type="button"
                                        key={city.id}
                                        onClick={() => {
                                            setSelectedCity(city)
                                            setQuery(`${city.name}, ${city.state}`)
                                        }}
                                        className="block text-left w-full cursor-pointer px-4 py-3 hover:bg-gray-100" >
                                        <CitySearchResult city={city} />
                                    </button>
                                ))
                            ) : (
                                <div className="px-4 py-3 text-text-secondary">
                                    No cities matching that search
                                </div>
                            )}

                        </div>
                    )}

                    </div>

                    <button
                        type="submit"
                        className="btn px-4! py-3!"
                        aria-label="Analyze costs"
                    >
                        {/* mobile is just the icon */}
                        <Search className="h-5 w-5 sm:hidden" />

                        <span className="hidden sm:inline">Analyze Costs</span>
                    </button>
                </form>
                <p className="text-center text-xs p-4 mb-16">
                    Data from the U.S. Census Bureau, the Bureau of Economic Analysis, and the Economic Policy Institute.
                </p>

            {(favoritesError || mutationError) && <p role="alert" className="text-center text-danger">{favoritesError || mutationError}</p>}
            {results && !token && <p className="text-center text-sm">Sign in to save favorite cities.</p>}
            {(loading || error || results) && (
                <div className="my-6 rounded-xl bg-card border mx-auto max-w-6xl">

                {loading && <Loader city={selectedCity} />}

                {error && (
                    <p className="mx-auto px-6 pb-20 text-danger">{error}</p>
                )}
                {results && (
                    <CityCard results={results}
                        isFavorite={isFavorite}
                        onToggleFavorite={handleFavorite}
                        favoriteDisabled={!token || favoritesLoading || pending || Boolean(favoritesError)}
                        favoriteTitle={token ? 'Toggle favorite city' : 'Sign in to save favorite cities'}
                    />
                )}
            </div>
            )}

        </div>
    )
}

export default CityLookup;