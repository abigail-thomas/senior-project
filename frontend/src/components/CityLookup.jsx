import {useEffect, useState} from 'react'
import { useNavigate } from "react-router-dom";
import { MoveRight } from 'lucide-react';
import Loader from "./Loader.jsx"
import { formatRPP, formatDollar, formatPercent } from "../utils/formatters";
import { getCities, getCityCosts } from "../utils/api";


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

    const navigate = useNavigate();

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


        {/* api fetch in here w {city} and {currency} */}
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


    return (

        <div className={`bg-bg transition-all duration-300 ${results || loading ? "py-8" : "py-8"}`}>

            {/* form for cities */}
                <form className="flex xl:max-w-4xl max-w-xl mb-2 px-6 py-4 bg-white mx-auto items-center gap-4 rounded-xl border"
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
                                        {city.name}, {city.state}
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
                    >Analyze Costs
                    </button>
                </form>
                <p className="text-center p-4">Data from the U.S. Census Bureau and the Bureau of Economic Analysis.</p>

            {(loading || error || results) && (
                <div className="mt-6 rounded-xl bg-card border mx-auto max-w-6xl">

                {loading && <Loader city={selectedCity} />}

                {error && (
                    <p className="mx-auto px-6 pb-20 text-danger">{error}</p>
                )}
                {results && (
                    <div>
                        <div className="mt-8 flex items-center justify-center gap-4">
                            <h2>
                                {results.location.city}, {results.location.state}
                            </h2>
                        </div>

                        <div className="grid grid-cols-1 p-4 rounded bg-white animate-fade-up">

                            {/* Census */}
                            <div className="rounded bg-white p-6 ">
                                <h2 className="">Housing &amp; Income</h2>
                                <p>Census ACS 2020-2024 data</p>

                                <div className="m-2 p-2 grid md:grid-cols-3 grid-cols-2 gap-6">
                                    <div className="card border p-3">
                                        <p className="text-sm! ">Median Rent</p>
                                        <h3>{formatDollar(results.housing.medianRent)}</h3>
                                    </div>
                                    <div className="card border p-3 ">
                                        <p className="text-sm!">Median Household Income</p>
                                        <h3>{formatDollar(results.housing.medianIncome)}</h3>
                                    </div>
                                    <div className="card border p-3 ">
                                        <p className="text-sm! ">Monthly Housing Costs</p>
                                        <h3>{formatDollar(results.housing.monthlyHousingCosts)}</h3>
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
                                    <div className="card border p-3 ">
                                        <p className="text-sm!">Metro Housing Price Level</p>
                                        <h3 className={formatRPP(results.priceParities.housing).color} >{formatRPP(results.priceParities.housing).percent}</h3>
                                        <p className="text-xs!">{formatRPP(results.priceParities.housing).direction}</p>
                                    </div>
                                </div>
                            </div>

                        </div>

                     <div className="flex justify-end p-4 pt-0">
                        <button
                            onClick={() => navigate(`/city/${selectedCity.place_ID}`)}
                            type="button"
                            className="group flex items-center gap-2 border rounded-xl text-text-primary px-4 py-2 text-sm hover:cursor-pointer">
                        View details
                            <MoveRight className="w-4 h-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </button>
                    </div>
                    </div>
                )}
            </div>
            )}

        </div>
    )
}

export default CityLookup;