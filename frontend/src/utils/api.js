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

    if (!res.ok) throw new Error("Couldn't load data for that city.");
    return organizeCostData(await res.json());
}

export async function getFavorites(token) {
    const res = await fetch(`${BASE_URL}/api/accounts/favorites/`, {
        headers: { Authorization: `Token ${token}` },
    });
    if (!res.ok) throw new Error("Couldn't load favorite cities. Refresh to try again.");
    return res.json();
}

export async function setFavorite(placeId, favorite, token) {
    // PUT saves the city; DELETE removes it.
    const method = favorite ? 'PUT' : 'DELETE';
    const res = await fetch(`${BASE_URL}/api/accounts/favorites/${encodeURIComponent(placeId)}/`, {
        method,
        headers: { Authorization: `Token ${token}` },
    });
    if (!res.ok) throw new Error("Couldn't update your favorites. Try again.");
}


export async function getProfile() {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${BASE_URL}/api/accounts/profile/`, {
        headers: { Authorization: `Token ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || data.detail || "Couldn't load your profile.");
    return data;
}

export async function getSavedBudgets(token) {
    const res = await fetch(`${BASE_URL}/api/accounts/budgets/`, {
        headers: { Authorization: `Token ${token}` },
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.error || "Couldn't load saved budgets.");
    }

    return data;
}

export async function saveBudget(name, budget, token) {
    const res = await fetch(`${BASE_URL}/api/accounts/budgets/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ name, budget }),
    });

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.error || "Couldn't save this budget.");
    }

    return data;
}