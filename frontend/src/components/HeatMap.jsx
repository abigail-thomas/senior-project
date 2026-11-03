// one metro and its city shapes for heat map
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet"; // only used to calculate the map's zoom area
// leaflet is an open-source JS library for building interactive maps btw
import { MoveRight} from "lucide-react";



const MAP_URL = "http://localhost:8000/api/map/city/";

// the color key in the corner of the map
function Legend() {
    return (
        <div className="absolute bottom-3 left-3 z-[1000] bg-white p-2 rounded-xl shadow text-xs">
            <p className="font-semibold mb-1">Your affordability</p>

            <div className="grid grid-cols-1 gap-2">

                <div className="flex  gap-1">
                    <span className="w-2.5 h-2.5 mt-0.5 rounded-full  " style={{ background: "#22C55E" }} />
                    <div>
                        <p className=" ">70–100</p>
                        <p className="text-[10px] ">Comfortable Lifestyle</p>
                    </div>
                </div>

                <div className="flex gap-1">
                    <span className="w-2.5 h-2.5 mt-0.5 rounded-full  " style={{ background: "#F59E0B" }} />
                    <div>
                        <p className=" ">50–69</p>
                        <p className="text-[10px] ">Covers the Basics</p>
                    </div>
                </div>

                <div className="flex gap-1">
                    <span className="w-2.5 h-2.5 mt-0.5 rounded-full " style={{ background: "#EF4444" }} />
                    <div>
                        <p className="">Under 50</p>
                        <p className="text-[10px] ">Below Budget</p>
                    </div>
                </div>

                {/* i took out no data for now
                <div className="flex gap-1">
                    <span className="w-2.5 h-2.5 mt-0.5 rounded-full  " style={{ background: "#7b807f" }} />
                    <div>
                        <p className="font-medium ">No data</p>
                    </div>
                </div>
                */}


            </div>
        </div>
    );
}

// fits the map to the metro, then locks it so users can zoom in but not out past it
function LockToMetro({ bounds }) {
    const map = useMap(); // the Leaflet map this component sits inside

    useEffect(() => {
        // zoom to fit the whole metro, with extra room at the bottom so the legend doesn't cover it
        map.fitBounds(bounds, {
            paddingTopLeft: [10, 10],
            paddingBottomRight: [10, 100],
            animate: false,                  // jump there instantly so getZoom() below is correct
        });
        map.setMinZoom(map.getZoom());       // can't zoom out past the metro
        map.setMaxBounds(map.getBounds());   // can't drag outside the starting view
    }, [map]);

    return null; // it doesn't draw anything, it just controls the map
}

function HeatMap( {placeId }) {

    const [mapData, setMapData] = useState(null);
    const [shapes, setShapes] = useState(null);
    const [error, setError] = useState(null);

    const navigate = useNavigate(); // lets the popup button switch pages without a full reload

    // code that runs after the components appears on the page
    useEffect(() => {

        // flips to true if a user looks up a different city before this one finishes laoding
        // throw away old request
        let ignore = false;

        async function loadMap() {
            try {
                // step 1: get scores from Django
                const token = localStorage.getItem("authToken")
                const response = await fetch(`${MAP_URL}?place_id=${placeId}`, {
                    headers: { Authorization: `Token ${token}` },
                });
                // extra check for errors like 400, 500 etc
                if (!response.ok) {
                    throw new Error(`Couldn't load map data (${response.status})`);
                }
                const data = await response.json();
                // step 2: get the state shape files
                const stateFiles = [];
                for (const code of data.state_codes) {
                    try {
                        const fileResponse = await fetch(`/geo/states/${code}.geojson`);
                        const file = await fileResponse.json();
                        stateFiles.push(file);
                    } catch (err) {
                        console.log("state file failed:", code, err);

                        // we haven't added this state's file yet (only Florida for now),
                        // so skip it instead of crashing the whole map
                    }
                }
                // step 3: keep only this metro's shapes
                // first, collect the place_IDs of every city in the metro
                // ex: ["1278300", "1253000", "1219650", ...]
                // we are leaving out "no data" cities for now at least
                const metroIds = [];
                for (const city of data.cities_score) {
                    if (city.score != null || city.place_ID === data.city.place_ID) {
                        metroIds.push(city.place_ID);
                    }
                }

                // then go through every shape in the state files
                // and keep the ones whose GEOID is in that list
                // (GEOID in the shape file = place_ID in our database)
                const metroShapes = [];
                for (const file of stateFiles) {
                    for (const shape of file.features) {
                        if (metroIds.includes(shape.properties.GEOID)) {
                            metroShapes.push(shape);
                        }
                    }
                }

                // console.log("state files loaded:", stateFiles.length);
                // console.log("metro ids:", metroIds.slice(0, 5), "shapes matched:", metroShapes.length);

                // save everything so React redraws with the map
                // (unless the user already looked up a different city, then throw it away)
                if (!ignore) {
                    setMapData(data);
                    setShapes({ type: "FeatureCollection", features: metroShapes }); // standard wrapper that every GeoJSON file uses
                }
            } catch (err) {
                // if any step fails, save the message so we can show it
                if (!ignore) {
                    setError(err.message);
                }
            }
        }
        // clear out the previous city's map
        setMapData(null);
        setShapes(null);
        setError(null);

        if (placeId) {
            loadMap();
        }
        // React runs this when placeId changes or the component leaves the page
        return () => {
            ignore = true;
        };
    }, [placeId]);

    // no city looked up yet -> show nothing
    if (!placeId) {
        return null;
    }

    // something failed while loading -> show the error message
    if (error) {
        return <p>{error}</p>;
    }

    // still waiting on Django or the shape files
    if (!mapData || !shapes) {
        return <p>Loading map…</p>;
    }

    // loaded, but no shapes matched (ex: a state we haven't added a file for yet)
    if (shapes.features.length === 0) {
        return <p>Map shapes for this area aren't available yet.</p>;
    }


    // drawing the map

    // quick lookup of each city's score: {"1278300": 72, "1253000": 61, ...}
    const scoreById = {};
    for (const city of mapData.cities_score) {
        scoreById[city.place_ID] = city.score;
    }

    // the city the user looked up, so we can outline it
    const selectedId = mapData.city.place_ID;

    // how each city shape looks: filled by score, looked-up city gets a thick dark outline
    // Leaflet calls this once for every shape
    function style(shape) {
        const score = scoreById[shape.properties.GEOID];

        // pick the fill color from the score (same colors as the legend)
        let fillColor = "#7b807f";
        if (score >= 70) {
            fillColor = "#22C55E";
        } else if (score >= 50) {
            fillColor = "#F59E0B";
        } else if (score != null) {
            fillColor = "#EF4444";
        }

        // looked-up city: darker fill
        // every other city: lighter fill + a thin white outline, so the looked-up one stands out
        let borderColor = "white";
        let borderWidth = 0.5;
        let fillOpacity = 0.65;
        if (shape.properties.GEOID === selectedId) {
            fillOpacity = 0.9;
            borderWidth = 1.5;
        }

        return {
            fillColor: fillColor,
            fillOpacity: fillOpacity,
            color: borderColor,
            weight: borderWidth,
        };
    }
    // extra behavior for each shape: a hover tooltip and a hover outline
    // Leaflet also calls this once for every shape
    function onEachFeature(shape, layer) {
        const name = shape.properties.NAME;
        const score = scoreById[shape.properties.GEOID];

        // the little box that follows the mouse
        if (score != null) {
            layer.bindTooltip(`<strong>${name}</strong><br/>Your score: ${score}`, { sticky: true });
        } else {
            layer.bindTooltip(`<strong>${name}</strong><br/>No score data`, { sticky: true });
        }

        layer.on({
            // hovering a city makes it darker, same as the looked-up city
            mouseover: (e) => e.target.setStyle({ fillOpacity: 0.9 ,weight: 2 }),

            // back to its normal look when the mouse leaves
            // (the looked-up city stays dark, since style() gives it 0.9)
            mouseout: (e) => e.target.setStyle(style(shape)),
        });

        // draw the looked-up city on top, so its neighbors' borders don't cover its outline
        if (shape.properties.GEOID === selectedId) {
            layer.on("add", () => layer.bringToFront());
        }

        // clicking a city opens a small popup with a link to its details page
        const cityId = shape.properties.GEOID;

        // the score's color, same groups as the map and legend
        const scoreColor = style(shape).fillColor;

        let scoreText = "No score data";
        if (score != null) {
            scoreText = `Your score: <strong style="color: ${scoreColor}">${score}</strong>`;
        }

        layer.bindPopup(`
            <div style="font-family: inherit; min-width: 120px;">
                <p style="margin: 0 4px 0 0; font-size: 14px; font-weight: 600; color: #1E293B;">
                    ${name}
                </p>
                <p style="margin: 2px 0 0; font-size: 12px; color: #64748B;">
                    ${scoreText}
                </p>
                <a href="/city/${cityId}"
                   style="margin-top: 8px; display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 600; color: #2563EB; text-decoration: none;"
                   onmouseover="this.querySelector('svg').style.transform='translateX(3px)'"
                   onmouseout="this.querySelector('svg').style.transform='translateX(0)'">
                    View details
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transition: transform 0.2s ease;">
                        <path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>
                    </svg>
                </a>
            </div>
        `);
    }

    // the rectangle that fits every city in the metro, so the map zooms to it
    const bounds = L.geoJSON(shapes).getBounds();

    return (
        <div>
            {/* title, ex: "Orlando-Kissimmee-Sanford Metro Area" */}
            {mapData.metro && (
                <p className="mt-1 text-xs text-text-secondary mb-5">
                    {mapData.metro.name} {mapData.metro.is_metro ? "Metro Area" : "Micro Area"}
                </p>
            )}

            {/* relative so the legend can sit in the map's corner */}
            <div className="relative">
                <MapContainer
                    key={selectedId}                  // a new city rebuilds the map so it re-zooms
                    bounds={bounds}                   // starting view
                    zoomSnap={0.25}                   // allows in-between zoom levels for a tighter fit
                    maxBoundsViscosity={1.0}          // makes the drag limit solid instead of springy
                    style={{ height: "450px", width: "100%" }} // Leaflet needs a real height
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; OpenStreetMap contributors'
                    />
                    {/* the colored city shapes */}
                    <GeoJSON data={shapes} style={style} onEachFeature={onEachFeature} />
                    {/* locks zoom-out and dragging to the metro */}
                    <LockToMetro bounds={bounds} />
                </MapContainer>
                <Legend />
            </div>
        </div>
    );
}

export default HeatMap;