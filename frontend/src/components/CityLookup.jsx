import {useEffect, useState} from 'react'
import { MoveRight } from 'lucide-react';
import organizeCostData from "../utils/organizeCostData";
import Loader from "./Loader.jsx"

/*
    Some format functions that will really help to keep code looking clean by avoiding repeats.
    These format the data if they pass the data null checks.
*/
function formatRPP(value) {
    if (value == null) {
        return {
            percent: "N/A",
            direction: "Data not available" ,
            color: "text-text-secondary",
        };
    }
    const percent = Math.abs(value - 100).toFixed(2) + "%";
    const direction = value < 100 ? "below the National average" : "above the National average";

    let color;
    if (value < 97) {
        color = "!text-success";
    } else if (value <= 103) {
        color = "!text-text-primary";
    } else if (value <= 110) {
        color = "!text-warning";
    } else {
        color = "!text-danger";
    }

    return { percent, direction, color};
    // return `${Math.abs(value - 100).toFixed(2)}% ${value <= 100 ? " below " : " above "} the national average`;
}

function formatDollar(value) {
    return value != null ? `$${value.toLocaleString()}` : "N/A";
}

function formatPercent(value) {
    if (value == null) {
        return { percent: "N/A", color: "!text-text-secondary" };
    }

    let color;
    if (value < 30) {
        color = "!text-success";
    } else if (value <= 50) {
        color = "!text-warning";
    } else {
        color = "!text-danger";
    }

    return { percent: `${value}%`, color };}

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
            const res = await fetch(
                `http://127.0.0.1:8000/api/cost-of-living/?place_id=${selectedCity.place_ID}`
            );
            const data = await res.json();
            organized = organizeCostData(data);


        } catch (e) {
            setError("Couldn't load data for that city. Try again.");
            console.log(e);
        } finally {
            const elapsed = Date.now() - start;
            if (elapsed < 3000) {
                await new Promise(show_results => setTimeout(show_results, 3000 - elapsed));
            }
            setLoading(false);
            setResults(organized);


        }

        // const organizedData = organizeCostData(data);

        // setResults(organizedData);

        // setHasSearched(true);

        console.log("city: ", selectedCity);
        // console.log("currency: ", currency);
    }


    return (

        <div className={`bg-bg transition-all duration-300 ${results || loading ? "py-8" : "py-20"}`}>

            <h1 className="mt-10 text-center p-4 ">New city. New budget.</h1>
            <p className="text-center">Compare prices between U.S. cities to find cost of your next move.</p>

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
                        <h2 className="mt-8 text-center">
                            {results.location.city}, {results.location.state}
                        </h2>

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
                                        </h3>                                    </div>
                                    <div className="card border p-3 ">
                                        <p className="text-sm!">Metro Housing Price Level</p>
                                        <h3 className={formatRPP(results.priceParities.housing).color} >{formatRPP(results.priceParities.housing).percent}</h3>
                                        <p className="text-xs!">{formatRPP(results.priceParities.housing).direction}</p>
                                    </div>
                                </div>
                            </div>


                            {/* Metro National Avgs
                                preline components Progress bar might be good
                            */}

                            {/* maybe we dont put thi son home page? it can be in more details or somehting
                            idk what do y'all think

                            {results.location.metro ? (
                                <div className="rounded bg-white p-6">
                                    <h2>National Averages</h2>
                                    <h4>{results.location.metro} Metro Area</h4>
                                    <p>BEA 2024 National Averages</p>
                            {/*
                            <div className="rounded bg-white p-6 mx-auto">
                                <h2>National Averages</h2>
                                <h4>{results.location.metro} Metro Area</h4>
                                <p>BEA 2024 National Averages</p>

                                <div className="mt-2 grid grid-cols-3 gap-4">

                                    <div className="m-2 p-2 grid md:grid-cols-3 grid-cols-2 gap-6">
                                    <div className="card">
                                        <p>Goods</p>
                                        <p>{formatRPP(results.priceParities.goods).percent} {formatRPP(results.priceParities.goods).direction}</p>
                                    </div>

                                     <div className="card">
                                        <p>Housing</p>
                                         <p>{formatRPP(results.priceParities.housing).percent} {formatRPP(results.priceParities.housing).direction}</p>
                                    </div>


                                    <div className="card">
                                        <p>Utilities</p>
                                        <p>{formatRPP(results.priceParities.utilities).percent} {formatRPP(results.priceParities.utilities).direction}</p>
                                    </div>
                                    <div className="card">
                                        <p>Other Services</p>
                                        <p>{formatRPP(results.priceParities.otherServices).percent} {formatRPP(results.priceParities.otherServices).direction}</p>
                                    </div>
                                    <div className="card">
                                        <p>All Items</p>
                                        <p>{formatRPP(results.priceParities.allItems).percent} {formatRPP(results.priceParities.allItems).direction}</p>
                                    </div>

                                </div>
                            </div>*

                        </div>/}
                    </div>

                                    </div>
                                </div>

                            ) : (
                                <div className="rounded bg-white p-6 mx-auto">
                                    <p>
                                        Price level data isn't published for this area. The BEA only reports
                                        metro areas, so smaller cities and rural places have no figures.
                                    </p>
                                </div>
                            )}
                            */}


                        </div>

                     <div className="flex justify-end p-4 pt-0">
                        <button
                            type="button"
                            onClick=""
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