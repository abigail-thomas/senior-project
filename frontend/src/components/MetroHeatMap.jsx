import { useEffect, useState } from "react";
import { MapContainer, TileLayer, GeoJSON } from "leaflet";// leaflet dependency for the heatmap

import { scoreColor} from "../utils/formatters.js";

const SCORES_URL = "http://localhost:8000/api/map/metro-scores/";

// score groups for the coloring of the heat map
// uses --color-success: #22C55E;
//     --color-warning: #F59E0B;
//     --color-danger: #EF4444;
// from index.css
// leaflet cant use tailwind le sighh
const SCORE_GROUPS = [
    { min: 70, hex: "#22C55E", label: "70–100  Comfortable Lifestyle" },
    { min: 50, hex: "#F59E0B", label: "50–69  Covers the Basics" },
    { min: 0,  hex: "#EF4444", label: "Under 50  Below Recommended Budget" },
];

//     --color-other: #7b807f;
const NO_SCORE_COLOR = "#7b807f";
function scoreHex(score) {
    if (score == null) {
        return NO_SCORE_COLOR;
    }
    return SCORE_GROUPS.find((group) =>
        score >= group.min
    ).hex;
}


// the color key in the corner of the map
function Legend() {
    return (
        <div style={{
            position: "absolute", bottom: 20, left: 20, zIndex: 1000,
            background: "white", padding: "10px 12px", borderRadius: 8,
            boxShadow: "0 1px 4px rgba(0,0,0,0.3)", fontSize: 13,
        }}>
            <strong>Your affordability</strong>
            {[...SCORE_GROUPS, { hex: NO_SCORE_COLOR, label: "No data" }].map((group) => (
                <div key={group.label} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
                    <span style={{ width: 14, height: 14, background: group.hex, display: "inline-block" }} />
                    {group.label}
                </div>
            ))}
        </div>
    );
}

export default function MetroMap() {
    const [shapes, setShapes] = useState(null);
    const [scores, setScores] = useState(null);
    const [error, setError] = useState(null);

    // load the metro shapes and the user's scores at the same time
    useEffect(() => {
        const token = localStorage.getItem("token"); // adjust to wherever your app stores it

        Promise.all([
            fetch("/geo/cbsa.geojson").then((r) => r.json()),
            fetch(SCORES_URL, { headers: { Authorization: `Token ${token}` } }).then((r) => {
                if (!r.ok) throw new Error(`Couldn't load scores (${r.status})`);
                return r.json();
            }),
        ])
            .then(([geo, data]) => {
                setShapes(geo);
                setScores(data.metros);
            })
            .catch((err) => setError(err.message));
    }, []);

    // color each metro shape by its average score
    function style(feature) {
        const metro = scores[feature.properties.GEOID];
        return {
            fillColor: scoreHex(metro?.avg),
            fillOpacity: metro ? 0.75 : 0.35,
            color: "white",
            weight: 0.6,
        };
    }

    // hover tooltip + outline highlight
    function onEachFeature(feature, layer) {
        const metro = scores[feature.properties.GEOID];
        const name = feature.properties.NAME;

        layer.bindTooltip(
            metro
                ? `<strong>${name}</strong><br/>Average score: ${metro.avg}<br/>Cities range ${metro.min}–${metro.max} (${metro.count} cities)`
                : `<strong>${name}</strong><br/>No score data`,
            { sticky: true }
        );

        layer.on({
            mouseover: (e) => e.target.setStyle({ weight: 2, color: "#333" }),
            mouseout: (e) => e.target.setStyle({ weight: 0.6, color: "white" }),
        });
    }

    if (error) return <p>{error}</p>;
    if (!shapes || !scores) return <p>Loading map…</p>;

    return (
        <div style={{ position: "relative" }}>
            <MapContainer
                center={[39.8, -98.6]}
                zoom={4}
                minZoom={3}
                maxBounds={[[15, -170], [72, -50]]}
                style={{ height: "600px", width: "100%" }}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; OpenStreetMap contributors &copy; CARTO'
                />
                <GeoJSON data={shapes} style={style} onEachFeature={onEachFeature} />
            </MapContainer>
            <Legend />
        </div>
    );
}