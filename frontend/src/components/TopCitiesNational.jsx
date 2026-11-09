
import { useEffect, useState } from "react";
import {Trophy, ExternalLink, MoveRight, BuildingComplexPlus} from "lucide-react";
import {Link, useNavigate} from "react-router-dom";


const CITY_URL = "http://localhost:8000/api/map/city/";
const METRO_URL = "http://localhost:8000/api/map/metro-scores/";

function TopCitiesNational( {metroId, onMetroClick} ) {
    const [places, setPlaces] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        let ignore = false;
        const token = localStorage.getItem("authToken");

        async function loadList() {
            try {
                const list = [];

                if (metroId) {
                    // metro view: the cities in this metro (the backend already ranks them)
                    const response = await fetch(`${CITY_URL}?metro_id=${metroId}`, {
                        headers: { Authorization: `Token ${token}` },
                    });
                    if (!response.ok) {
                        throw new Error(`Couldn't load cities (${response.status})`);
                    }
                    const data = await response.json();

                    for (let i = 0; i < data.cities_score.length; i++) {
                        const city = data.cities_score[i];
                        list.push({
                            id: city.place_ID,
                            name: city.name,
                            score: city.score,
                            href: `/city/${city.place_ID}`, // opens its details page
                        });
                    }
                } else {
                    // U.S. view: every metro (the backend already ranks them)
                    const response = await fetch(METRO_URL, {
                        headers: { Authorization: `Token ${token}` },
                    });
                    if (!response.ok) {
                        throw new Error(`Couldn't load metros (${response.status})`);
                    }
                    const data = await response.json();
                    console.log("rank data:", data);


                    for (let i = 0; i < data.ranked_metros.length; i++) {
                        const metro = data.ranked_metros[i];
                        list.push({
                            id: metro.geoid,
                            name: metro.name,
                            score: metro.avg,
                            detail: `${metro.count} cities`,
                            onClick: () => onMetroClick(metro.geoid, metro.name), // opens it on the map
                        });
                    }
                }

                if (!ignore) {
                    setPlaces(list);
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
    }, [metroId]);





    return (
        <div className="bg-white rounded-xl border-border border p-6 flex-1 flex flex-col">
            <span className="flex items-baseline gap-2">
                <BuildingComplexPlus className="translate-y-1 text-text-primary" />
                <h3 className="mb-1">Top Cities for You</h3>
            </span>
            <p className="text-xs">
                {metroId
                    ? "The cities in this area where your income goes furthest."
                    : "The metro areas where your income goes furthest, based on your salary and household."}
            </p>

        </div>
    )
}

export default TopCitiesNational;