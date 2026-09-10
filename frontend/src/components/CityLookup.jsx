import {useEffect, useState} from 'react'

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

        {/* api fetch in here w {city} and {currency} */}
        const res = await fetch(
            `http://127.0.0.1:8000/api/cost-of-living/?place_id=${selectedCity.place_ID}`
        );
        const data = await res.json();

        setResults(data);

        // setHasSearched(true);

        console.log("city: ", selectedCity);
        // console.log("currency: ", currency);

        console.log(data);

        console.log("here");
    }

    return (
        <div className="bg-bg  py-20">
            <div className="mx-auto max-w-3xl  text-center">

                <h1 className="text-center p-4 ">A hero slogan here</h1>
                <p className="text-center">some description text here</p>

            {/* form for cities */}
                <form className="flex xl:max-w-3xl max-w-xl mt-8 mb-2 px-6 py-4 bg-white mx-auto items-center gap-4 rounded-xl border"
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
                        <div className="absolute mt-3 top-full bg-white rounded-xl shadow-lg border">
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



                {/* 100 is the national average baseline
             so if something is 109.0, it is 9% above the national average
             if it is 95.00, then its 5% below the national average*/}
            {results && (
                <div className="m-4 p-4 rounded-xl bg-white">

                    {/* City */}
                    <h2 className="text-3xl font-bold">
                        {results.place.name}, {results.place.state}
                    </h2>

                    {/* Census */}
                    <div className="mt-6 rounded-2xl bg-white p-6">
                        <h3 className="text-2xl font-semibold">
                            Housing & Income
                        </h3>

                        <div className="mt-4 grid grid-cols-2 gap-4">

                            <div>
                                <p className="">Median Rent</p>
                                <p className="text-xl font-semibold">
                                    ${results.census.median_rent.toLocaleString()}
                                </p>
                            </div>

                            <div>
                                <p className="">
                                    Median Household Income
                                </p>
                                <p className="text-xl font-semibold">
                                    ${results.census.median_income.toLocaleString()}
                                </p>
                            </div>

                            <div>
                                <p className="">
                                    Monthly Housing Costs
                                </p>
                                <p className="text-xl font-semibold">
                                    ${results.census.housing_costs.toLocaleString()}
                                </p>
                            </div>

                            <div>
                                <p className="">
                                    Median Home Value
                                </p>
                                <p className="text-xl font-semibold">
                                    ${results.census.median_home_value.toLocaleString()}
                                </p>
                            </div>

                            <div>
                                <p className="">
                                    Rent as % of Income
                                </p>
                                <p className="text-xl font-semibold">
                                    {results.census.rent_as_percent_income}%
                                </p>
                            </div>

                        </div>
                    </div>

                    <h1>BEA RPP Scores:</h1>
                    {results.bea.BEAAPI.Results.Data.map((item) => {
                        if (item.Code === "MARPP-2") {
                            if (item.DataValue <= 100) {
                                return (
                                    <p key={item.Code}>
                                        Goods: {(100 - item.DataValue).toFixed(2)}% below the national average
                                    </p>
                                )
                            } else {
                                return (
                                    <p key={item.Code}>
                                        Goods: {(item.DataValue - 100).toFixed(2)}% above the national average
                                    </p>
                                )
                            }
                        }

                        if (item.Code === "MARPP-3") {
                            if (item.DataValue <= 100) {
                                return (
                                    <p key={item.Code}>
                                        Housing: {(100 - item.DataValue).toFixed(2)}% below the national average
                                    </p>
                                )
                            } else {
                                return (
                                    <p key={item.Code}>
                                        Housing: {(item.DataValue - 100).toFixed(2)}% above the national average
                                    </p>
                                )
                            }
                        }

                        if (item.Code === "MARPP-4") {
                            if (item.DataValue <= 100) {
                                return (
                                    <p key={item.Code}>
                                        Utilities: {(100 - item.DataValue).toFixed(2)}% below the national average
                                    </p>
                                )
                            } else {
                                return (
                                    <p key={item.Code}>
                                        Utilities: {(item.DataValue - 100).toFixed(2)}% above the national average
                                    </p>
                                )
                            }
                        }

                        if (item.Code === "MARPP-5") {
                            if (item.DataValue <= 100) {
                                return (
                                    <p key={item.Code}>
                                        Other Services: {(100 - item.DataValue).toFixed(2)}% below the national average
                                    </p>
                                )
                            } else {
                                return (
                                    <p key={item.Code}>
                                        Other Services: {(item.DataValue - 100).toFixed(2)}% above the national average
                                    </p>
                                )
                            }
                        }

                        if (item.Code === "MARPP-1") {
                            if (item.DataValue <= 100) {
                                return (
                                    <p key={item.Code}>
                                        All Items: {(100 - item.DataValue).toFixed(2)}% below the national average
                                    </p>
                                )
                            } else {
                                return (
                                    <p key={item.Code}>
                                        All Items: {(item.DataValue - 100).toFixed(2)}% above the national average
                                    </p>
                                )
                            }
                        }
                    })}
                </div>
            )}
            </div>
            </div>
        </div>
    )
}

export default CityLookup;