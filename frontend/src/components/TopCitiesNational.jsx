
import { useEffect, useState } from "react";
import {Trophy, ExternalLink, MoveRight, BuildingComplexPlus, MousePointerClick} from "lucide-react";
import {Link, useNavigate} from "react-router-dom";

import Loader from "./Loader.jsx"
import { API_BASE_URL } from "../utils/api.js";

//const CITY_URL = "http://localhost:8000/api/map/city/";
//const METRO_URL = "http://localhost:8000/api/map/metro-scores/";
// combined it
const TOP_URL = `${API_BASE_URL}/api/map/top-cities/`;

// im thinking maybe to make a modal/pop up for filtering?
// not sure idk currently just 2 exclusive pills (bth cannot be on simaltanously)
// but i want to filter by like state, or metro, nearby, etc...
// so a modal may be better for all that. or a drop down for Filter that has z index of 100 so its on top


// population sldier filter
// 0 is any size (include small places)
// next step is 10K bc that excludes the tiny places, i feel like 1k,and 5k are not neccesary
const POP_SLIDER = [0, 10000, 25000, 50000, 100000, 250000];


function TopCitiesNational( {metroId, onMetroClick} ) {
    const [places, setPlaces] = useState(null);
    const [error, setError] = useState(null);

    const [popStep, setPopSet] = useState(1); // default is 10k this first step in POP_SLIDER
    // smallest population to include 10k+ by default
    const [minPopulation, setMinPopulation] = useState(10000);

    // add a timer to the sldier so it doesnt relaod every drag instantly
    useEffect(() => {
        const timer = setTimeout(() => {
            setMinPopulation(POP_SLIDER[popStep]);
        }, 300); // 300 ms
        // if the slider moves again before 300ms, cancel the old timer
        return () => clearTimeout(timer);
    }, [popStep]);

    useEffect(() => {
        let ignore = false;
        const token = localStorage.getItem("authToken");

        async function loadList() {
            /* what the data returns:
            * national view/ all metros view:
            * houshold type
            * metros unsorted
            *   - id, name, avg score, min score, max score, number of cities in metro
            * ranked metros by score
            *   - avg score, number of cities, id, name
            * }
            * city view
            * scored cities list
            *   - metro id, city name, city id, score, state
            * household type
            * name of city (null tho bc nothing is clicked on)
            * metro
            *   - metro id (again), is_metro, name of metro
            * rank (null also bc no city selected)
            * total ranked cities in metro
            * state codes (example 12 for FL)
            * then top ten cities in metro ranked by score
            */
            // we want to be able to filter by population prob as well so i'll add that in the view
            // sort/filter  connected to the map, if at national view u see metros
            // Map at national view - list: top 10 cities in the whole U.S.
            // Map zoomed into Orlando - list: top 10 cities in the Orlando metro
            // i'll start w score sorting tho bc thats gonna be the easiest

            try {
                // nationally or just the open metro, plus the size filter if one is chosen
                let url = `${TOP_URL}?min_population=${minPopulation}`;
                if (metroId) {
                    url = `${url}&metro_id=${metroId}`;
                }

                const response = await fetch(url, {
                    headers: { Authorization: `Token ${token}` },
                });
                if (!response.ok) {
                    throw new Error(`Couldn't load cities (${response.status})`);
                }
                const data = await response.json();

                console.log(data)

                // the backend already picked the top 10, best first
                if (!ignore) {
                    setPlaces(data.top_cities);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message);
                }
            }
        }

        // start fresh whenever the view changes
        setPlaces(null);
        setError(null);
        loadList();


        return () => {
            ignore = true;
        };
    }, [metroId, minPopulation]);


    // the top 10 (empty while loading)
    let topTen = [];
    if (places) {
        topTen = places;
    }

    console.log(topTen);

    return (

    <div className="bg-white rounded-xl border-border border p-4 sm:p-6 flex-1 flex flex-col">
            <span className="flex items-baseline gap-2">
                <BuildingComplexPlus className="h-6 w-6 translate-y-1 text-text-primary" />
                <h3 className="mb-1">Affordable Cities for You</h3>
            </span>



        {metroId && (
            <>


                <p className="text-xs">
                    The cities in this area where your income goes furthest, based on your salary and household.
                </p>

                <div className="mt-4 mb-2 flex flex-col gap-2">
                    <label
                        htmlFor="pop-slider"
                        className="flex justify-between text-xs"
                    >
                        <p className="">Minimum population</p>
                        <span className="font-medium text-text-primary">
                            {popStep === 0
                                ? "Any size"
                                : `${POP_SLIDER[popStep].toLocaleString()}+ residents`}
                        </span>
                    </label>

                    <input
                        id="population-slider"
                        type="range"
                        min={0}
                        max={POP_SLIDER.length - 1}
                        step={1}
                        value={popStep}
                        onChange={(e) => setPopSet(Number(e.target.value))}
                        className="range-slider"
                        style={{ "--fill": `${(popStep / (POP_SLIDER.length - 1)) * 100}%` }}
                    />

                    <div className="flex justify-between text-tiny text-text-secondary">
                        <span>Any</span>
                        <span>10k</span>
                        <span>25k</span>
                        <span>50k</span>
                        <span>100k</span>
                        <span>250k</span>
                    </div>
                </div>

                {/* something went wrong */}
                {error && <p className="py-4 text-center text-xs text-danger">{error}</p>}

                {/* still loading */}
                {!error && !places && (
                    <div className="flex justify-center py-8">
                        <Loader />
                    </div>
                )}

                {/* nothing this size here */}
                {places && places.length === 0 && (
                    <p className="py-4 text-center text-xs text-text-secondary">
                        No cities this size here. Try a smaller population size.
                    </p>
                )}




                {/* row 1 */}
                {topTen[0] && (
                    <Link to={`/city/${topTen[0].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">1. {topTen[0].name}
                            </span>
                            <span className="block text-xs text-text-secondary">
                                {topTen[0].population.toLocaleString()} residents
                            </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                topTen[0].score < 50 ? "text-danger" :
                                    topTen[0].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{topTen[0].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>
                )}

                {/* row 2 */}
                {topTen[1] && (
                    <Link to={`/city/${topTen[1].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">2. {topTen[1].name}</span>
                            <span className="block text-xs text-text-secondary">
                                {topTen[1].population.toLocaleString()} residents
                            </span>

                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                topTen[1].score < 50 ? "text-danger" :
                                    topTen[1].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{topTen[1].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>
                )}


                {/* row 3 */}
                {topTen[2] && (
                    <Link to={`/city/${topTen[2].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">3. {topTen[2].name}
                            </span>
                            <span className="block text-xs text-text-secondary">
                                {topTen[2].population.toLocaleString()} residents
                            </span>

                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                topTen[2].score < 50 ? "text-danger" :
                                    topTen[2].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{topTen[2].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>
                )}

                {/* row 4 */}
                {topTen[3] && (
                    <Link to={`/city/${topTen[3].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">4. {topTen[3].name}
                            </span>
                            <span className="block text-xs text-text-secondary">
                                {topTen[3].population.toLocaleString()} residents
                            </span>

                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                topTen[3].score < 50 ? "text-danger" :
                                    topTen[3].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{topTen[3].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>
                )}

                {/* row 5 -- maybe just gonna do top 5... */}
                {topTen[4] && (
                    <Link to={`/city/${topTen[4].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">5. {topTen[4].name}
                            </span>
                            <span className="block text-xs text-text-secondary">
                                {topTen[4].population.toLocaleString()} residents
                            </span>

                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                topTen[4].score < 50 ? "text-danger" :
                                    topTen[4].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{topTen[4].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>
                )}
                {topTen[5] && (
                    <Link to={`/city/${topTen[5].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                                    <span className="min-w-0">
                                        <span className="block truncate">6. {topTen[5].name}
                                        </span>
                                        <span className="block text-xs text-text-secondary">
                                {topTen[5].population.toLocaleString()} residents
                            </span>

                                    </span>
                        <span className="flex shrink-0 items-center gap-2">
                                        <span className={`font-medium ${
                                            topTen[5].score < 50 ? "text-danger" :
                                                topTen[5].score >= 70 ? "text-success" :
                                                    "text-warning"
                                        }`}>{topTen[5].score}</span>
                                        <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                                    </span>
                    </Link>
                )}
                {topTen[6] && (
                    <Link to={`/city/${topTen[6].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                            <span className="min-w-0">
                                <span className="block truncate">7. {topTen[6].name}
                                </span>
                                <span className="block text-xs text-text-secondary">
                                {topTen[6].population.toLocaleString()} residents
                            </span>

                            </span>
                        <span className="flex shrink-0 items-center gap-2">
                                <span className={`font-medium ${
                                    topTen[6].score < 50 ? "text-danger" :
                                        topTen[6].score >= 70 ? "text-success" :
                                            "text-warning"
                                }`}>{topTen[6].score}</span>
                                <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                            </span>
                    </Link>
                )}

                {topTen[7] && (
                    <Link to={`/city/${topTen[7].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                            <span className="min-w-0">
                                <span className="block truncate">8. {topTen[7].name}
                                </span>
                                <span className="block text-xs text-text-secondary">
                                {topTen[7].population.toLocaleString()} residents
                            </span>

                            </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                topTen[7].score < 50 ? "text-danger" :
                                    topTen[7].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{topTen[7].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>
                )}

                {/*

                 {topTen[8] && (
                    <Link to={`/city/${topTen[8].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                            <span className="min-w-0">
                                <span className="block truncate">9. {topTen[8].name}
                                </span>
                                <span className="block text-xs text-text-secondary">
                                {topTen[8].population.toLocaleString()} residents
                            </span>

                            </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                topTen[8].score < 50 ? "text-danger" :
                                    topTen[8].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{topTen[8].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>
                )}
                {topTen[9] && (
                    <Link to={`/city/${topTen[9].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                            <span className="min-w-0">
                                <span className="block truncate">10. {topTen[9].name}
                                </span>
                                <span className="block text-xs text-text-secondary">
                                {topTen[9].population.toLocaleString()} residents
                            </span>

                            </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                topTen[9].score < 50 ? "text-danger" :
                                    topTen[9].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{topTen[9].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>
                )}
                */}

            </>
        )}
        {!metroId && (
            <>
                <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center text-text-secondary">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-bg">
                    <MousePointerClick className="h-6 w-6" aria-hidden="true" />
                </span>
                    <p className="max-w-56 text-sm">
                        Select a metro area on the map to see personalized top cities.
                    </p>
                </div>
            </>
        )}



    </div>


    )
}

export default TopCitiesNational;