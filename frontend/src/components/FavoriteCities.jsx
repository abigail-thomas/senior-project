import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, Heart } from 'lucide-react';
import CityCard from './CityCard';
import useFavorites from '../hooks/useFavorites';
import { getCityCosts } from '../utils/api';

// Each saved city loads its data once when the dashboard opens.
function FavoriteCitySlide({ city, selected, pending, onRemove }) {
    const [costs, setCosts] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        async function loadCosts() {
            try {
                const data = await getCityCosts(city.place_ID);
                if (active) setCosts(data);
            } catch {
                if (active) setError("Couldn't load this city's costs.");
            }
        }

        loadCosts();
        return () => { active = false; };
    }, [city.place_ID]);

    return (
        <div className={`col-start-1 row-start-1 ${selected ? '' : 'invisible'}`}
            aria-hidden={!selected} inert={!selected}>
            {costs ? (
                <CityCard results={costs} isFavorite onToggleFavorite={onRemove}
                    favoriteDisabled={pending} favoriteTitle="Remove from favorites" />
            ) : error ? (
                <div className="min-h-[520px] p-6">
                    <p role="alert" className="text-danger">{error}</p>
                    <button type="button" onClick={onRemove} disabled={pending}
                        className="mt-4 flex items-center gap-2 rounded-xl border p-3 cursor-pointer disabled:opacity-50">
                        <Heart className="text-[#EF4444]" fill="currentColor" size={20} aria-hidden="true" /> Remove from favorites
                    </button>
                </div>
            ) : <p role="status" className="min-h-[520px] p-6">Loading city data...</p>}
        </div>
    );
}

export default function FavoriteCities() {
    const { favorites, loading, pending, error, mutationError, toggleFavorite } = useFavorites();
    const [index, setIndex] = useState(0);
    const [query, setQuery] = useState('');
    const [showResults, setShowResults] = useState(false);

    // Search only the saved cities, using either the city name or state.
    const search = query.toLowerCase().replace(/,/g, '').trim();
    const filteredCities = favorites.filter(savedCity =>
        `${savedCity.name} ${savedCity.state}`.toLowerCase().includes(search)
    );

    function jumpToCity(savedCity) {
        const position = favorites.findIndex(item => item.place_ID === savedCity.place_ID);
        if (position === -1) return;
        setIndex(position);
        setQuery('');
        setShowResults(false);
    }

    // Removing the last card should select the previous card.
    const currentIndex = Math.min(index, Math.max(0, favorites.length - 1));
    const city = favorites[currentIndex];

    if (loading) return <p role="status">Loading favorite cities...</p>;
    if (error) return <p role="alert" className="text-danger">{error}</p>;
    if (!favorites.length) return (
        <div className="rounded-xl border border-dashed bg-white px-6 py-12 text-center sm:py-16">
            <Heart className="mx-auto mb-4 text-[#EF4444]" size={32} aria-hidden="true" />
            <h3 className="text-xl">No favorite cities yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm">Click the heart on a city card to save it here.</p>
            <Link to="/" className="btn mt-6 inline-flex">Search for a city</Link>
        </div>
    );

    return (
        <div>
            {mutationError && <p role="alert" className="mb-3 text-danger">{mutationError}</p>}
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div className="relative w-full sm:max-w-md"
                onBlur={event => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setShowResults(false);
                }}>
                <label htmlFor="favorite-city-search" className="mb-2 block text-sm font-semibold text-text-primary">
                    Jump to city
                </label>
                <div className="relative">
                    <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                    <input id="favorite-city-search" type="search" value={query}
                        placeholder="Search your favorite cities"
                        autoComplete="off"
                        aria-controls={showResults ? 'favorite-city-results' : undefined}
                        onFocus={() => setShowResults(true)}
                        onChange={event => {
                            setQuery(event.target.value);
                            setShowResults(true);
                        }}
                        onKeyDown={event => {
                            if (event.key === 'Escape') setShowResults(false);
                            if (event.key === 'Enter' && showResults && filteredCities.length === 1) {
                                event.preventDefault();
                                jumpToCity(filteredCities[0]);
                            }
                        }}
                        className="w-full rounded-xl border bg-white py-3 pl-11! pr-4 text-text-primary" />
                </div>
                {showResults && (
                    <div id="favorite-city-results" className="absolute top-full z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border bg-white shadow-lg">
                        {filteredCities.length ? (
                            <ul aria-label="Matching favorite cities">
                                {filteredCities.map(savedCity => (
                                    <li key={savedCity.place_ID}>
                                        <button type="button" onClick={() => jumpToCity(savedCity)}
                                            className="block w-full cursor-pointer px-4 py-3 text-left text-text-primary hover:bg-bg ">
                                            {savedCity.name}, {savedCity.state}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : <p role="status" className="px-4 py-3 text-sm">No favorite cities match your search.</p>}
                    </div>
                )}
            </div>
            <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
                <p aria-live="polite">{city.name}, {city.state} · {currentIndex + 1} of {favorites.length}</p>
                <div className="flex gap-2">
                    <button type="button" aria-label="Previous favorite city" disabled={currentIndex === 0}
                        onClick={() => setIndex(currentIndex - 1)}
                        className="rounded-xl border bg-white p-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-text-secondary ">
                        <ChevronLeft aria-hidden="true " className="text-text-primary" />
                    </button>
                    <button type="button" aria-label="Next favorite city" disabled={currentIndex === favorites.length - 1}
                        onClick={() => setIndex(currentIndex + 1)}
                        className="rounded-xl border bg-white p-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-text-secondary ">
                        <ChevronRight aria-hidden="true" className="text-text-primary" />
                    </button>
                </div>
            </div>
            </div>
            <div className="grid rounded-xl border bg-white overflow-hidden">
                {favorites.map((savedCity, position) => (
                    <FavoriteCitySlide key={savedCity.place_ID} city={savedCity}
                        selected={position === currentIndex} pending={pending}
                        onRemove={() => toggleFavorite(savedCity)}
                    />
                ))}
            </div>
        </div>
    );
}
