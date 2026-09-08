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
        <div className="bg-bg font-gabarito">
            <h1 className="  text-center p-5 text-4xl">Cost of Living</h1>

            {/* form for cities */}
            <div className="mx-auto p-4">
                <form className="grid grid-row grid-cols-4 xl:w-[50%] mx-auto items-center gap-4" onSubmit={handleSubmit} action="">

                    <div className="relative row-2 col-span-4">

                    {/* the city searching*/}
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setSelectedCity(null)}}
                        placeholder="Enter city"
                        required
                        className="row-1 col-span-4 w-full p-4 rounded-xl bg-white"
                    />

                    {/* city dropdown */}
                    {query && !selectedCity && (
                        <div className="absolute z-10 w-full mt-2 bg-white rounded-xl shadow-lg overflow-hidden">
                            {filteredCities.length > 0 ? (
                                filteredCities.map((city) => (
                                    <button
                                        type="button"
                                        key={city.id}
                                        onClick={() => {
                                            setSelectedCity(city)
                                            setQuery(`${city.name}, ${city.state}`)
                                        }}
                                        className="block w-full text-left px-4 py-3 hover:bg-gray-100" >
                                        {city.name}, {city.state}
                                    </button>
                                ))
                            ) : (
                                <div className="text-gray">
                                    No cities matching that search
                                </div>
                            )}
                            </div>
                    )}

                        {/* dont need currency anymore }
                    <select className="row-2 text-text col-span-2 p-2 rounded-xl bg-white"
                            name="currency"
                            id="currency"
                            value={currency}
                            onChange={(event) => setCurrency(event.target.value)}
                    >
                        <option value="USD">$USD - US Dollar</option>
                        <option value="EUR">€EUR - Euro</option>
                        <option value="GBP">£GBP - British Pound</option>
                        <option value="JPY">¥JPY - Japanese Yen</option>
                        <option value="CAD">$CAD - Canadian Dollar</option>
                        <option value="THB">฿THB - Thai Baht</option>


                    </select>*/}

                    <button
                        type="submit"
                        className="row-2 col-span-2 btn"
                    >Analyze Costs</button>

                    </div>
                </form>

            </div>

            {/* 100 is the national average baseline
             so if something is 109.0, it is 9% above the national average
             if it is 95.00, then its 5% below the national average*/}
            {results && (
                <div>
                    {results.bea.BEAAPI.Results.Data.map((item) => {
                        if (item.Code === "MARPP-2") {
                            return <p key={item.Code}>Goods: {item.DataValue}</p>
                        }

                        if (item.Code === "MARPP-3") {
                            return <p key={item.Code}>Housing: {item.DataValue}</p>
                        }

                        if (item.Code === "MARPP-4") {
                            return <p key={item.Code}>Utilities: {item.DataValue}</p>
                        }

                        if (item.Code === "MARPP-5") {
                            return <p key={item.Code}>Other Services: {item.DataValue}</p>
                        }

                        if (item.Code === "MARPP-1") {
                            return <p key={item.Code}>All Items: {item.DataValue}</p>
                        }
                    })}
                </div>
            )}

        </div>
    )
}

export default CityLookup;