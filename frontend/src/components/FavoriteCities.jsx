import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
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
                        <Star className="text-warning" fill="currentColor" size={20} aria-hidden="true" /> Remove from favorites
                    </button>
                </div>
            ) : <p role="status" className="min-h-[520px] p-6">Loading city data...</p>}
        </div>
    );
}

export default function FavoriteCities() {
    const { favorites, loading, pending, error, mutationError, toggleFavorite } = useFavorites();
    const [index, setIndex] = useState(0);

    // Removing the last card should select the previous card.
    const currentIndex = Math.min(index, Math.max(0, favorites.length - 1));
    const city = favorites[currentIndex];

    if (loading) return <p role="status">Loading favorite cities...</p>;
    if (error) return <p role="alert" className="text-danger">{error}</p>;
    if (!favorites.length) return (
        <div className="rounded-2xl border border-dashed bg-white px-6 py-12 text-center sm:py-16">
            <Star className="mx-auto mb-4 text-primary" size={32} aria-hidden="true" />
            <h3 className="text-xl">No favorite cities yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm">Click the star on a city card to save it here.</p>
            <Link to="/" className="btn mt-6 inline-flex">Search for a city</Link>
        </div>
    );

    return (
        <div>
            {mutationError && <p role="alert" className="mb-3 text-danger">{mutationError}</p>}
            <div className="mb-4 flex items-center justify-between gap-3">
                <p aria-live="polite">{city.name}, {city.state} · {currentIndex + 1} of {favorites.length}</p>
                <div className="flex gap-2">
                    <button type="button" aria-label="Previous favorite city" disabled={currentIndex === 0}
                        onClick={() => setIndex(currentIndex - 1)}
                        className="rounded-xl border bg-white p-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                        <ChevronLeft aria-hidden="true" />
                    </button>
                    <button type="button" aria-label="Next favorite city" disabled={currentIndex === favorites.length - 1}
                        onClick={() => setIndex(currentIndex + 1)}
                        className="rounded-xl border bg-white p-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
                        <ChevronRight aria-hidden="true" />
                    </button>
                </div>
            </div>
            {/* Cards share one grid space. Hidden cards still keep its height steady. */}
            <div className="grid rounded-2xl border bg-white overflow-hidden">
                {favorites.map((savedCity, position) => (
                    <FavoriteCitySlide key={savedCity.place_ID} city={savedCity}
                        selected={position === currentIndex} pending={pending}
                        onRemove={() => toggleFavorite(savedCity)} />
                ))}
            </div>
        </div>
    );
}
