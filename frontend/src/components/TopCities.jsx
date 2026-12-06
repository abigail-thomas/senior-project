
import { useEffect, useState } from "react";
import {Trophy, ExternalLink, MoveRight, ChartColumnBig, MessageCircleWarning  } from "lucide-react";
import {Link, useNavigate} from "react-router-dom";
import EmptyState from "./EmptyState.jsx";
import { API_BASE_URL } from "../utils/api.js";

const MAP_URL = `${API_BASE_URL}/api/map/city/`;





function TopCities( {placeId} ) {
    const [data, setData] = useState(null);
    const navigate = useNavigate();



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
        <div className="bg-white rounded-xl border-border border p-4 sm:p-6 flex-1 flex flex-col">
            <span className="flex items-baseline gap-2">
                <Trophy className="h-6 w-6 translate-y-1 text-text-primary" />
                <h3 className="mb-2">Nearby Cities for You</h3>
            </span>


            {data.metro ? (
                <>
                    {data.rank ? (
                        <p className="pb-2 text-xs">
                            {data.city.name} ranks #{data.rank} out of {data.ranked_total} cities in this metropolitan area.
                            Here are the most affordable cities for you in the same metro.
                        </p>
                    ) :
                        <p className=" pb-2 text-xs">
                            Here are the most affordable cities for you in the same metro.
                        </p>
                    }



                    <Link to={`/city/${data.top_cities[0].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">1. {data.top_cities[0].name}
                            </span>
                            <span className="block text-xs text-text-secondary">
                                {data.top_cities[0].population.toLocaleString()} residents
                            </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                data.top_cities[0].score < 50 ? "text-danger" :
                                    data.top_cities[0].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{data.top_cities[0].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>

                    <Link to={`/city/${data.top_cities[1].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">2. {data.top_cities[1].name}
                            </span>
                            <span className="block text-xs text-text-secondary">
                                {data.top_cities[1].population.toLocaleString()} residents
                            </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                data.top_cities[1].score < 50 ? "text-danger" :
                                    data.top_cities[1].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{data.top_cities[1].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>

                    <Link to={`/city/${data.top_cities[2].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">3. {data.top_cities[2].name}
                            </span>
                            <span className="block text-xs text-text-secondary">
                                {data.top_cities[2].population.toLocaleString()} residents
                            </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                data.top_cities[2].score < 50 ? "text-danger" :
                                    data.top_cities[2].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{data.top_cities[2].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>

                    <Link to={`/city/${data.top_cities[3].place_ID}`}
                          className="group flex items-center justify-between gap-3 border-b border-border py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">4. {data.top_cities[3].name}
                            </span>
                            <span className="block text-xs text-text-secondary">
                                {data.top_cities[3].population.toLocaleString()} residents
                            </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                data.top_cities[3].score < 50 ? "text-danger" :
                                    data.top_cities[3].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{data.top_cities[3].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>

                    <Link to={`/city/${data.top_cities[4].place_ID}`}
                          className="group flex items-center justify-between gap-3  py-2 text-sm text-text-primary transition duration-300 ease-in-out hover:text-primary">
                        <span className="min-w-0">
                            <span className="block truncate">5. {data.top_cities[4].name}
                            </span>
                            <span className="block text-xs text-text-secondary">
                                {data.top_cities[4].population.toLocaleString()} residents
                            </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                            <span className={`font-medium ${
                                data.top_cities[4].score < 50 ? "text-danger" :
                                    data.top_cities[4].score >= 70 ? "text-success" :
                                        "text-warning"
                            }`}>{data.top_cities[4].score}</span>
                            <MoveRight className="h-4 w-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </span>
                    </Link>



                </>
            ): (
                // no numbers at all
                <EmptyState
                    icon={<MessageCircleWarning    className="h-6 w-6" aria-hidden="true" />}
                    title="No nearby cities to compare"
                    message="This place isn't linked to a metro or micro area, so there's no group of nearby cities to rank."
                />
            )}



        </div>
    )
}

export default TopCities;