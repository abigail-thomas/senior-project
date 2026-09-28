import organizeCostData from "../utils/organizeCostData";
const BASE_URL = "http://127.0.0.1:8000";


// get da cities -- we were doing this in CityLookup before but this is more reusable
export async function getCities() {
    const res = await fetch(`${BASE_URL}/api/cities/`);
    return res.json();
}

// cost data for one city
export async function getCityCosts(placeId) {
    const token = localStorage.getItem("authToken");

    const res = await fetch(
        `${BASE_URL}/api/cost-of-living/?place_id=${placeId}`,
        { headers: token ? { Authorization: `Token ${token}` } : {} }
    );

    return organizeCostData(await res.json());
}