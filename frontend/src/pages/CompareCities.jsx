import CitySearchResult from "../components/CitySearchResult";
import { useEffect, useState } from "react";
import { getCityCosts, getCities } from "../utils/api";
import { Plus, X } from "lucide-react";

function CompareCities() {

    // the selected cities to compare
    const [cityIds, setCityIds] = useState([]);
    // every city, for the search
    const [allCities, setAllCities] = useState([]);
    // what the user types
    const [query, setQuery] = useState("");
    // the data from the cities
    const [results, setResults] = useState({});
    // is the add card a dashed button (false) or a search (true)
    const [isAdding, setIsAdding] = useState(false);
    // error
    const [error, setError] = useState(null);

    // load the city list when the page opens
    useEffect(() => {
        async function loadCities() {
            setAllCities(await getCities());
        }
        loadCities();
    }, []);

    async function addCity(placeId) {
        // if the city is already being compared, or the comparison is full, skip it
        if (cityIds.includes(placeId) || cityIds.length >= 4) {
            return;
        }

        setError(null);

        // add the new city's id to the end of the list
        setCityIds((current) => [...current, placeId]);

        try {
            const data = await getCityCosts(placeId);

            // keep every city already loaded (the latest version), and add this one
            setResults((current) => {
                const updated = { ...current };
                updated[placeId] = data;
                return updated;
            });
        } catch (err) {
            setError("Couldn't load that city. Try again.");
            console.error(err);

            // it failed, so take it  out of the list
            setCityIds((current) => {
                const kept = [];
                for (let i = 0; i < current.length; i++) {
                    if (current[i] !== placeId) {
                        kept.push(current[i]);
                    }
                }
                return kept;
            });
        }
    }

    // turn the add card back into the dashed button
    function closeSearch() {
        setIsAdding(false);
        setQuery("");
    }

    // a city was picked from the search
    function pickCity(placeId) {
        addCity(placeId);
        closeSearch();
    }

    //  find the matches, same idea as CityLookup.jsx
    const matches = [];
    const search = query.toLowerCase().replace(/,/g, "").trim();

    if (search) {
        for (let i = 0; i < allCities.length && matches.length < 3; i++) {
            const city = allCities[i];
            const full = `${city.name} ${city.state}`.toLowerCase();

            // skip cities already being compared
            if (full.startsWith(search) && !cityIds.includes(city.place_ID)) {
                matches.push(city);
            }
        }
    }

    // one button per match
    const matchButtons = [];
    for (let i = 0; i < matches.length; i++) {
        const city = matches[i];
        matchButtons.push(
            <button
                key={city.id}
                type="button"
                onClick={() => pickCity(city.place_ID)}
                className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm hover:bg-bg"
            >
                <CitySearchResult city={city} />
            </button>
        );
    }

    // build one card per chosen city
    const cards = [];
    for (let i = 0; i < cityIds.length; i++) {
        const id = cityIds[i];
        const city = results[id];  // this city's data, or undefined if it's still loading

        if (!city) {
            // still loading
            cards.push(
                <div key={id} className="min-h-64 rounded-xl border border-border bg-white p-6 text-sm text-text-secondary">
                    Calculating your score…
                </div>
            );
        } else {
            cards.push(
                <div key={id} className="min-h-64 rounded-xl border border-border bg-white p-6">
                    <h4 className="text-medium font-semibold">{city.location.city}, {city.location.state}</h4>
                    <span className={`text-[45px] font-bold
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

    // add card if not yet 4 cities
    if (cityIds.length < 4) {
        if (!isAdding) {
            // default - add a city card - dashed
            cards.push(
                <button
                    key="add"
                    type="button"
                    onClick={() => setIsAdding(true)}
                    className="flex min-h-64 cursor-pointer flex-col items-center justify-center
                    gap-2 rounded-xl border border-dashed border-border text-text-secondary transition hover:border-primary hover:bg-white"
                >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary">
                        <Plus className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-semibold text-text-primary">Add a city</span>
                </button>
            );
        } else {
            // searching
            cards.push(
                <div key="add" className="flex min-h-64 flex-col gap-3 rounded-xl border-border border bg-white p-4">
                    <div className="flex items-center justify-between">
                        <span className="font-semibold">Add a city</span>
                        <button
                            type="button"
                            onClick={closeSearch}
                            aria-label="cancel"
                            className="cursor-pointer rounded-full p-1.5 text-text-secondary hover:bg-bg"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>

                    <label htmlFor="add-city" className="sr-only">Search for a city</label>
                    <input
                        id="add-city"
                        type="text"
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Escape") {
                                closeSearch();
                            }
                        }}
                        placeholder="Search for a city"
                        className="w-full rounded-xl border border-border px-3 py-2"
                    />

                    <div className="flex flex-col">
                        {search && matches.length === 0 && (
                            <p className="px-3 py-2 text-sm">No cities matching that search</p>
                        )}
                        {matchButtons}
                    </div>
                </div>
            );
        }
    }

    return (
        <div className="bg-bg px-6 py-12 min-h-screen">
            <div className="mx-auto max-w-7xl">
                <div className="pb-10">
                    <h1 className="text-3xl!">Compare Cities</h1>
                    <p className="mt-2 text-sm">Add up to 4 cities to find your best fit.</p>
                </div>

                {/* shown if a city failed to load */}
                {error && <p className="mb-4 text-sm text-danger">{error}</p>}

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {cards}
                </div>
            </div>
        </div>
    );
}

export default CompareCities;