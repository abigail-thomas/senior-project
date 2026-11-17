import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCityCosts, getCities } from "../utils/api";

import Loader from "../components/Loader.jsx";
function CompareCities(){

    // the selected cities to compare
    const [cityIds, setCityIds] = useState([]);
    // the data from the cities
    const [results, setResults] = useState({});
    // error
    const [error, setError] = useState(null);

    async function addCity(placeId) {
        // if city is alr being compared, skip it
        // if the comparisons are full
        if (cityIds.includes(placeId) || cityIds.length >= 4) {
            return;
        }

        setError(null);
        console.log("place id: ", placeId);
        console.log("cityIds: ", cityIds)

        // add new city's id to end of list
        setCityIds([...cityIds, placeId]);


        try {
            const data = await getCityCosts(placeId);
            //setResults(data);
            console.log("data:", data);

            // add to the results
            // ... will copy  every city alr in results
            const addedCities = {...results};
            // add new city at is place id
            addedCities[placeId] = data;
            setResults(addedCities);






        } catch (err) {
            setError("Couldn't load that city. Try again.");
            console.error(err);
        }
    }

    console.log("Results:", results);
    //console.log("city: ", results.placeId);
    //console.log(cityIds);

    // build one card per chosen city
    const cards = [];
    for (let i = 0; i < cityIds.length; i++) {
        const id = cityIds[i];
        const city = results[id];  // this city's data, or undefined if it's still loading

        if (!city) {
            // still loading
            cards.push(
                <div key={id} className="rounded-xl border border-border bg-white p-6">
                    Calculating your score…
                </div>
            );
        } else {
            cards.push(
                <div key={id} className="rounded-xl border border-border bg-white p-6">
                    <h4 className="text-medium font-semibold">{city.location.city}, {city.location.state}</h4>
                    <span className={`text-[45px] font-bold border-b border-border
                    ${
                        city.personalScore < 50 ? `text-danger` :
                        city.personalScore >= 70 ? `text-success` :
                            `text-warning`
                    }`}>{city.personalScore}
                    </span>

                </div>
            );
        }
    }

    return (
        <div className="bg-bg px-6 py-12 min-h-screen">
            <div className="mx-auto max-w-7xl pb-10">
                <div className="flex items-start justify-between gap-3 sm:gap-6">
                    <div className="">
                        <div className="">

                            <h1 className="text-3xl! ">
                                Compare Cities
                            </h1>
                            <p className="mt-2 text-sm">Add up to 4 cities to find your best fit.</p>
                        </div>


                    </div>


                </div>




            </div>
                { cityIds.length > 0 && (
                    <div className="grid xl:grid-cols-4 md:grid-cols-2  gap-4">
                            {cards}

                    </div>
                )}


                <button type="button" className="btn" onClick={() => addCity("1238250")}>
                    Test: add Lakeland
                </button>
            <button type="button" className="btn" onClick={() => addCity("1242575")}>
                Test: add Maitland
            </button>
        </div>
    )
}
export default CompareCities;