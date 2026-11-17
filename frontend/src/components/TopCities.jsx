
import { useEffect, useState } from "react";
import {Trophy, ExternalLink, MoveRight, ChartColumnBig, MessageCircleWarning  } from "lucide-react";
import {Link, useNavigate} from "react-router-dom";
import EmptyState from "./EmptyState.jsx";

const MAP_URL = "http://localhost:8000/api/map/city/";


const green = "#22C55E";
const amber = "#F59E0B";
const red = "#EF4444";


function TopCities( {placeId} ) {
    const [data, setData] = useState(null);
    const navigate = useNavigate();


    const above69 = [];

    useEffect(() => {
        let ignore = false;

        async function loadRank() {
            try {
                const token = localStorage.getItem("authToken");
                const response = await fetch(`${MAP_URL}?place_id=${placeId}`, {
                    headers: { Authorization: `Token ${token}` },
                });
                if (!response.ok) {
                    return; // if it fails, the card just doesn't show
                }
                const result = await response.json();
                if (!ignore) {
                    setData(result);
                }
            } catch (err) {
                console.log("metro rank failed:", err);
            }



        }
        setData(null);
        if (placeId) {
            loadRank();
        }

        return () => {
            ignore = true;
        };

    }, [placeId]);

    // still loading
    if (!data ) {
        return null;
    }
    console.log("rank data:", data);




    return (
        <div className="bg-white rounded-xl border-border border p-6 flex-1 flex flex-col">
            <span className="flex items-baseline gap-2">
                <Trophy className="translate-y-1 text-text-primary" />
                <h3 className="mb-1">Nearby Cities for You</h3>
            </span>


            {data ? (
                <>
                    {data.rank ? (
                        <p className=" text-xs">
                            {data.city.name} ranks #{data.rank} out of {data.ranked_total} cities in this metropolitan area.
                            Here are the most affordable cities for you in the same metro.
                        </p>
                    ) :
                        <p className=" text-xs">
                            Here are the most affordable cities for you in the same metro.
                        </p>
                    }



                    <div className="flex justify-between text-medium! py-1 border-b border-border mt-4 text-text-primary!">
                        <span>1. {data.top_cities[0].name}</span>
                        <span className={`font-medium flex items-center gap-2
                ${
                            data.top_cities[0].score < 50 ? `text-danger` :
                                data.top_cities[0].score > 69 ? `text-success` :
                                    `text-warning`
                        }`}>{data.top_cities[0].score}

                            <button
                                onClick={() => navigate(`/city/${data.cities_score[0].place_ID}`)}
                                type="button"
                                className="group  hover:cursor-pointer ">
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </span>
                    </div>

                    {data.top_cities[1] && (
                        <div className="flex justify-between text-medium! py-1 border-b border-border mt-1 text-text-primary!">
                            <span>2. {data.top_cities[1].name}</span>
                            <span className={`font-medium flex items-center gap-2
                ${
                                data.top_cities[1].score < 50 ? `text-danger` :
                                    data.top_cities[1].score > 69 ? `text-success` :
                                        `text-amber`
                            }`}>{data.top_cities[1].score}

                                <button
                                    onClick={() => navigate(`/city/${data.cities_score[1].place_ID}`)}
                                    type="button"
                                    className="group  hover:cursor-pointer ">
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </span>
                        </div>
                    )}

                    {data.top_cities[2] && (
                        <div className="flex justify-between text-medium! py-1 border-b border-border mt-1 text-text-primary!">
                            <span>3. {data.top_cities[2].name}</span>
                            <span className={`font-medium flex items-center gap-2
                ${
                                data.top_cities[2].score < 50 ? `text-danger` :
                                    data.top_cities[2].score > 69 ? `text-success` :
                                        `text-amber`
                            }`}>{data.top_cities[2].score}

                                <button
                                    onClick={() => navigate(`/city/${data.cities_score[2].place_ID}`)}
                                    type="button"
                                    className="group  hover:cursor-pointer ">
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </span>

                        </div>
                    )}

                    {data.top_cities[3] && (
                        <div className="flex justify-between text-medium! py-1 border-b border-border mt-1 text-text-primary!">
                            <span>4. {data.top_cities[3].name}</span>
                            <span className={`font-medium flex items-center gap-2
                ${
                                data.top_cities[3].score < 50 ? `text-danger` :
                                    data.top_cities[3].score > 69 ? `text-success` :
                                        `text-amber`
                            }`}>{data.top_cities[3].score}

                                <button
                                    onClick={() => navigate(`/city/${data.cities_score[3].place_ID}`)}
                                    type="button"
                                    className="group  hover:cursor-pointer ">
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </span>
                        </div>
                    )}

                    {data.top_cities[4] && (
                        <div className="flex justify-between text-medium! border-b border-border py-1 mt-1 text-text-primary!">
                            <span>5. {data.top_cities[4].name}</span>
                            <span className={`font-medium flex items-center gap-2
                ${
                                data.top_cities[4].score < 50 ? `text-danger` :
                                    data.top_cities[4].score > 69 ? `text-success` :
                                        `text-amber`
                            }`}>{data.top_cities[4].score}

                                <button
                                    onClick={() => navigate(`/city/${data.cities_score[4].place_ID}`)}
                                    type="button"
                                    className="group  hover:cursor-pointer ">
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </span>
                        </div>
                    )}{data.top_cities[5] && (
                    <div className="flex justify-between text-medium! border-b border-border py-1 mt-1 text-text-primary!">
                        <span>6. {data.top_cities[5].name}</span>
                        <span className={`font-medium flex items-center gap-2
                ${
                            data.top_cities[5].score < 50 ? `text-danger` :
                                data.top_cities[5].score > 69 ? `text-success` :
                                    `text-amber`
                        }`}>{data.top_cities[5].score}

                            <button
                                onClick={() => navigate(`/city/${data.cities_score[5].place_ID}`)}
                                type="button"
                                className="group  hover:cursor-pointer ">
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </span>
                    </div>
                )}
                    {data.top_cities[6] && (
                        <div className="flex justify-between text-medium! border-b border-border py-1 mt-1 text-text-primary!">
                            <span>7. {data.top_cities[6].name}</span>
                            <span className={`font-medium flex items-center gap-2
                ${
                                data.top_cities[6].score < 50 ? `text-danger` :
                                    data.top_cities[6].score > 69 ? `text-success` :
                                        `text-amber`
                            }`}>{data.top_cities[6].score}

                                <button
                                    onClick={() => navigate(`/city/${data.cities_score[6].place_ID}`)}
                                    type="button"
                                    className="group  hover:cursor-pointer ">
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </span>
                        </div>
                    )}
                    {data.top_cities[7] && (
                        <div className="flex justify-between text-medium!  py-1 mt-1 text-text-primary!">
                            <span>8. {data.top_cities[7].name}</span>
                            <span className={`font-medium flex items-center gap-2
                ${
                                data.top_cities[7].score < 50 ? `text-danger` :
                                    data.top_cities[7].score > 69 ? `text-success` :
                                        `text-amber`
                            }`}>{data.top_cities[7].score}

                                <button
                                    onClick={() => navigate(`/city/${data.cities_score[7].place_ID}`)}
                                    type="button"
                                    className="group  hover:cursor-pointer ">
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </span>
                        </div>
                    )}


                </>
            ): (
                // no numbers at all: one friendly message instead of four blanks
                <EmptyState
                    icon={<MessageCircleWarning   className="h-6 w-6" aria-hidden="true" />}
                    title="Not Enough Local Data"
                    message={`The Census Bureau doesn't publish housing and income figures for places as small as ${results.location.city}.`}
                />
            )}



        </div>
    )
}

export default TopCities;