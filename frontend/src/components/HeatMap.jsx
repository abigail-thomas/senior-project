// one metro and its city shapes for heat map
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet"; // only used to calculate the map's zoom area
// leaflet is an open-source JS library for building interactive maps btw
import {MessageCircleWarning, MoveRight} from "lucide-react";
import MapLegend from "./MapLegend.jsx";
import Loader from "./Loader.jsx";
import EmptyState from "./EmptyState.jsx";
import { API_BASE_URL } from "../utils/api.js";

const CITY_URL = `${API_BASE_URL}/api/map/city/`;
const METRO_URL = `${API_BASE_URL}/api/map/metro-scores/`;

// leaflet needs hex values bruh
function scoreColor(score) {
    if (score >= 70) {
        return "#22C55E";
    }
    if (score >= 50) {
        return "#F59E0B";
    }
    else{
        return "#EF4444";
    }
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
        map.setMaxZoom(map.getZoom() + 4);       // can't zoom in too far ( + 2 means it can go 2 zooms in past the default level)
        map.setMaxBounds(map.getBounds());   // can't drag outside the starting view
    }, [map]);

    return null; // it doesn't draw anything, it just controls the map
}

//  pass in level, ids, and the click so we can move from metro level to city level reusing code instead of two whole components
// set the size so the maps stay the same size even on different pages
function HeatMap( { level = "city", placeId, metroId, onMetroClick, height = "500px", showMetroName = true }) {

    const [mapData, setMapData] = useState(null);
    const [shapes, setShapes] = useState(null);
    const [error, setError] = useState(null);

    const navigate = useNavigate(); // lets the popup button switch pages without a full reload

    // for the loading animation -- add credit in the readme
    let [loading, setLoading] = useState(true);

    // code that runs after the components appears on the page
    useEffect(() => {

        // flips to true if the user moves on before this finishes loading
        // so an old, slower request doesn't overwrite the new map
        let ignore = false;
        const token = localStorage.getItem("authToken");

        // metro level map every metro's average + the national metro shapes
        async function loadMetroMap() {
            const response = await fetch(METRO_URL, {
                headers: { Authorization: `Token ${token}` },
            });
            if (!response.ok) {
                throw new Error(`Couldn't load metro scores (${response.status})`);
            }
            const data = await response.json();

            const shapeResponse = await fetch("/geo/cbsa.geojson");
            const geo = await shapeResponse.json();

            // remove data with null value
            const scoredShapes = [];
            for (const shape of geo.features) {
                if (data.metros[shape.properties.GEOID]) {
                    scoredShapes.push(shape);
                }
            }

            if (!ignore) {
                setMapData(data);
                setShapes({ type: "FeatureCollection", features: scoredShapes });
            }
        }

        async function loadCityMap() {
            try {
                // step 1: get scores from Django

                // city pages pass placeId, the browse page passes metroId
                let lookup = `place_id=${placeId}`;
                if (metroId) {
                    lookup = `metro_id=${metroId}`;
                }

                const response = await fetch(`${CITY_URL}?${lookup}`, {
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
                    }
                }
                // step 3: keep only this metro's shapes
                // first, collect the place_IDs of every city in the metro
                // ex: ["1278300", "1253000", "1219650", ...]
                // we are leaving out "no data" cities for now at least
                const metroIds = [];
                for (const city of data.cities_score) {
                    metroIds.push(city.place_ID);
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

        async function loadMap() {
            try {
                if (level === "metro") {
                    await loadMetroMap();
                } else {
                    await loadCityMap();
                }
            } catch (err) {
                // if any step fails, save the message so we can show it
                if (!ignore) {
                    setError(err.message);
                }
            }
            finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }
        // clear out the previous city's map
        setMapData(null);
        setShapes(null);
        setLoading(true);
        setError(null);

        //
        if (level === "metro" || placeId || metroId) {
            loadMap();
        }

        // React runs this when placeId changes or the component leaves the page
        return () => {
            ignore = true;
        };
    }, [level, placeId, metroId]);

    // no city looked up yet -> show nothing
    if (level === "city" && !placeId && !metroId) {
        return null;
    }

    // something failed while loading
    if (error) {
        return (
            <div className="flex items-center justify-center" style={{ height: height }}>
                <p>{error}</p>
            </div>
        );
        }

    // loading
    if (loading || !mapData || !shapes) {
        return (
            <div className="flex items-center justify-center" style={{ height: height }}>
                <Loader />
            </div>
        );
    }

    // loaded but no shapes matched
    if (shapes.features.length === 0) {
        return (
            <div className="flex" style={{ height: height }}>
                <EmptyState
                    icon={<MessageCircleWarning className="h-6 w-6" aria-hidden="true" />}
                    title="No nearby cities to map"
                    message="This place isn't part of a metro area, or the cities around it don't have enough data to score yet."
                />
            </div>
        );
    }


    // quick lookup of each city's score: {"1278300": 72, "1253000": 61, ...}
    const scoreById = {};
    if (level === "metro") {
        for (const geoid in mapData.metros) {
            scoreById[geoid] = mapData.metros[geoid].avg;
        }
    }
    else {
        for (const city of mapData.cities_score) {
            scoreById[city.place_ID] = city.score;
        }
    }


    // the city the user looked up, so we can outline it
    // non when we are at the metro level
    let selectedId = null;
    if (level ==="city" && mapData.city) {
        selectedId = mapData.city.place_ID;
    }

    // how each city shape looks: filled by score, looked-up city gets a thick dark outline
    // Leaflet calls this once for every shape
    function style(shape) {
        const score = scoreById[shape.properties.GEOID];

        // looked-up city: darker fill
        // every other city: lighter fill + a thin white outline, so the looked-up one stands out
        let borderColor = "white";
        let borderWidth = 0.5;
        let fillOpacity = 0.65;
        if (shape.properties.GEOID === selectedId) {
            fillOpacity = 0.9;
            borderWidth = 2;
        }

        return {
            fillColor: scoreColor(score),
            fillOpacity: fillOpacity,
            color: borderColor,
            weight: borderWidth,
        };
    }
    // extra behavior for each shape: a hover tooltip and a hover outline
    // Leaflet also calls this once for every shape
    function onEachFeature(shape, layer) {
        const name = shape.properties.NAME;
        const geoid = shape.properties.GEOID;

        const score = scoreById[geoid];

        // metro level map
        if (level === "metro") {
            let areaType = "Micro Area";
            if (shape.properties.LSAD === "M1") {
                areaType = "Metro Area";
            }

            if (score != null) {
                const metro = mapData.metros[geoid];

                // the little box that follows the mouse
                layer.bindTooltip(
                    `<strong>${name}</strong><br/>${areaType} · ${metro.count} cities<br/>Average score: ${score}`,
                    { sticky: true }
                );

                // clicking a metro opens a small popup; its button flies in and shows the metro's cities
                if (onMetroClick) {
                    layer.bindPopup(`
                        <div style="font-family: inherit; min-width: 150px;">
                            <p style="margin: 0 16px 0 0; font-size: 14px; font-weight: 600; color: #1E293B;">
                                ${name}
                            </p>
                            <p style="margin: 2px 0 0; font-size: 12px; color: #64748B;">
                                ${areaType} · ${metro.count} cities
                            </p>
                            <p style="margin: 2px 0 0; font-size: 12px; color: #64748B;">
                                Average score: <strong style="color: ${scoreColor(score)};">${score}</strong>
                            </p>
                            <button type="button" class="view-cities-button"
                               style="margin-top: 8px; padding: 0; border: 0; background: none; display: inline-flex; align-items: center; gap: 4px; font-family: inherit; font-size: 13px; font-weight: 600; color: #2563EB; cursor: pointer;"
                               onmouseover="this.querySelector('svg').style.transform='translateX(3px)'"
                               onmouseout="this.querySelector('svg').style.transform='translateX(0)'">
                                View cities
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transition: transform 0.3s ease-in-out;">
                                    <path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>
                                </svg>
                            </button>
                        </div>
                    `);

                    // when the popup opens, give its button the fly-in behavior
                    layer.on("popupopen", (e) => {
                        const button = e.popup.getElement().querySelector(".view-cities-button");

                        button.onclick = () => {
                            const map = layer._map;
                            map.closePopup();

                            // when the fly-in animation finishes, tell the page which metro was picked
                            map.once("moveend", () => onMetroClick(geoid, name));

                            // animate the map to fit this metro's outline
                            map.flyToBounds(layer.getBounds(), { duration: 0.8 });
                        };
                    });
                }
            } else {
                // if no score
                layer.bindTooltip(`<strong>${name}</strong><br/>No score data`, { sticky: true });
            }
        }

        // city level map
        if (level === "city") {
            if (score != null) {
                layer.bindTooltip(`<strong>${name}</strong><br/>Your score: ${score}`, {sticky: true});

                // clicking a city opens a small popup with a link to its details page
                layer.bindPopup(`
                    <div style="font-family: inherit; min-width: 120px;">
                        <p style="margin: 0 16px 0 0; font-size: 14px; font-weight: 600; color: #1E293B;">
                            ${name}
                        </p>
                        <p style="margin: 2px 0 0; font-size: 12px; color: #64748B;">
                            Your score: <strong style="color: ${scoreColor(score)};">${score}</strong>
                        </p>
                        <a href="/city/${geoid}"
                           style="margin-top: 8px; display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 600; color: #2563EB; text-decoration: none;"
                           onmouseover="this.querySelector('svg').style.transform='translateX(3px)'"
                           onmouseout="this.querySelector('svg').style.transform='translateX(0)'">
                            View details
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transition: transform 0.3s ease-in-out;">
                                <path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>
                            </svg>
                        </a>
                    </div>
                `);
            } else {
                layer.bindTooltip(`<strong>${name}</strong><br/>No score data`, {sticky: true});
            }
            // draw the looked-up city on top, so its neighbors' borders don't cover it
            if (geoid === selectedId) {
                layer.on("add", () => layer.bringToFront());
            }
        }


        layer.on({
            // hovering a city makes it darker, same as the looked-up city
            mouseover: (e) => e.target.setStyle({fillOpacity: 0.9, weight: 2}),

            // back to its normal look when the mouse leaves
            // (the looked-up city stays dark, since style() gives it 0.9)
            mouseout: (e) => e.target.setStyle(style(shape)),
        });
    }

    let mapStart = { center: [39.5, -97], zoom: 4, minZoom: 3 };
    let bounds = null;
    if (level === "city") {
        bounds = L.geoJSON(shapes).getBounds();
        mapStart = { bounds: bounds };
    }



    return (

        <div>
        {mapData && (
            <>
                {showMetroName && mapData.metro && (
                    <p className="mt-1 text-xs !mb-5">
                        {mapData.metro.name} {mapData.metro.is_metro ? "Metro Area" : "Micro Area"}
                    </p>
                )}

                {/* relative so the legend can sit in the map's corner */}
                <div className="relative">
                    <MapContainer
                        className="isolate"                    // keeps Leaflet's internal z-indexes (400-1000) inside the map
                        key={selectedId || metroId || level}   // a new city, metro, or level rebuilds the map
                        {...mapStart}                          // where the map starts (see above)
                        zoomSnap={0.25}                        // allows in-between zoom levels
                        maxBoundsViscosity={1.0}               // makes the drag limit solid instead of springy
                        style={{ height: height, width: "100%" }}
                    >
                        <TileLayer
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                            attribution='&copy; OpenStreetMap contributors'
                        />
                        <GeoJSON data={shapes} style={style} onEachFeature={onEachFeature} />

                        {/* city level only: lock the view to the metro */}
                        {level === "city" && <LockToMetro bounds={bounds} />}
                    </MapContainer>
                    <MapLegend />
                </div>
            </>
        )}

            {!mapData && (
                <EmptyState
                    icon={<MessageCircleWarning
                        className="h-6 w-6" aria-hidden="true" />}
                    title="Map shapes not avaliable."
                    message={`.`}
                />
            )}

        </div>
    );
}

export default HeatMap;