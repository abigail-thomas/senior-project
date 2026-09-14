import {useEffect, useState} from 'react'
import organizeCostData from "../utils/organizeCostData";
import Loader from "./Loader.jsx"

/*
    Some format functions that will really help to keep code looking clean by avoiding repeats.
    These format the data if they pass the data null checks.
*/
function formatRPP(value) {
    if (value == null) {
        return "Data not available";
    }
    return `${Math.abs(value - 100).toFixed(2)}% ${value <= 100 ? " below " : " above "} the national average`;
}

function formatDollar(value) {
    return value != null ? `$${value.toLocaleString()}` : "N/A";
}

function formatPercent(value) {
    return value != null ? `${value}%` : "N/A";
}

function CityLookup() {

    /* notes:
    - useState is when my component needs to remember something can change,
    it's not a static value, basically a var
    */

    let [query, setQuery] = useState(""); // what the user types to filter the dropdown
    let [cities, setCities] = useState([]); // list of cities from django that user selects from
    let [selectedCity, setSelectedCity] = useState(null); // what the user actually selects
    // let [currency, setCurrency] = useState("USD"); // if we are only doing US cities we may be able to remove this
    let [results, setResults] = useState(null);
    // let [hasSearched, setHasSearched] = useState(false);

    // for the loading animation -- add credit in the readme
    let [loading, setLoading] = useState(false);
    let [error, setError] = useState(null);

    useEffect(() => {
        async function loadCities() {
            const res = await fetch("http://127.0.0.1:8000/api/cities");
            const data = await res.json();

            setCities(data);
        }
        loadCities();
    }, [])

    {/* filtering the drop down and limiting to top 10 results*/}
    const filteredCities = cities.filter((city) =>
        city.name.toLowerCase().startsWith(query.toLowerCase())
    ).slice(0, 10)

    async function handleSubmit(e) {
        e.preventDefault();

        if (!selectedCity) {
            return
        }
        setLoading(true);
        setError(null);
        setResults(null);


        {/* api fetch in here w {city} and {currency} */}
        try {
            const res = await fetch(
                `http://127.0.0.1:8000/api/cost-of-living/?place_id=${selectedCity.place_ID}`
            );
            const data = await res.json();
            setResults(organizeCostData(data));
            console.log(data);


        } catch (e) {
            setError("Couldn't load data for that city. Try again.");
            console.log(e);
        } finally {
            setLoading(false);
        }

        // const organizedData = organizeCostData(data);

        // setResults(organizedData);

        // setHasSearched(true);

        console.log("city: ", selectedCity);
        // console.log("currency: ", currency);
    }

    return (

        <div className={`bg-bg transition-all duration-300 ${results || loading ? "py-8" : "py-20"}`}>

                <h1 className="text-center p-4 ">A hero slogan here</h1>
                <p className="text-center">some description text here</p>

            {/* form for cities */}
                <form className="flex xl:max-w-4xl max-w-xl mt-8 mb-2 px-6 py-4 bg-white mx-auto items-center gap-4 rounded-xl border"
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
                        <div className="absolute mt-3 top-full w-full bg-white rounded-xl shadow-lg border">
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



                <div className="rounded-xl bg-card border">


                    {loading && <Loader city={selectedCity?.name} />}

                    {error && (
                        <p className="mx-auto max-w-5xl px-6 pb-20 text-danger">{error}</p>
                    )}
                {/* 100 is the national average baseline
             so if something is 109.0, it is 9% above the national average
             if it is 95.00, then its 5% below the national average*/}
            {results && (
                <div className="m-4 p-4 rounded-xl bg-white animate-fade-up">

                    {/* City */}
                    <h2 className="text-3xl font-bold">
                        {results.location.city}, {results.location.state}
                    </h2>

                    {/* Census */}
                    <div className="mt-6 rounded-2xl bg-white p-6">
                        <h3 className="text-2xl font-semibold">
                            Housing & Income
                        </h3>

                        <div className="mt-4 grid grid-cols-2 gap-4">

                            <div>
                                <p>Median Rent</p>
                                <p className="text-xl font-semibold">
                                    {formatDollar(results.housing.medianRent)}
                                </p>
                            </div>

                            <div>
                                <p>Median Household Income</p>
                                <p className="text-xl font-semibold">
                                    {formatDollar(results.housing.medianIncome)}
                                </p>
                            </div>

                            <div>
                                <p>Monthly Housing Costs</p>
                                <p className="text-xl font-semibold">
                                    {formatDollar(results.housing.monthlyHousingCosts)}
                                </p>
                            </div>

                            <div>
                                <p>Median Home Value</p>
                                <p className="text-xl font-semibold">
                                    {formatDollar(results.housing.medianHomeValue)}
                                </p>
                            </div>

                            <div>
                                <p>Rent as % of Income</p>
                                <p className="text-xl font-semibold">
                                    {formatPercent(results.housing.rentPercentIncome)}
                                </p>
                            </div>

                        </div>
                    </div>

                    <h1>BEA RPP Scores:</h1>

                    <p>Goods: {formatRPP(results.priceParities.goods)}</p>

                    <p>Housing: {formatRPP(results.priceParities.housing)}</p>

                    <p>Utilities: {formatRPP(results.priceParities.utilities)}</p>

                    <p>Other Services: {formatRPP(results.priceParities.otherServices)}</p>

                    <p>All Items: {formatRPP(results.priceParities.allItems)}</p>
                </div>
            )}
            </div>

        </div>
    )
}

export default CityLookup;