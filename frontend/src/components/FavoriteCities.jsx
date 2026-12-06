import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import CityCarouselControls from './CityCarouselControls';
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
                        className="mt-4 flex items-center gap-2 rounded-xl border p-3 cursor-pointer transition duration-300 ease-in-out hover:border-primary hover:text-primary disabled:opacity-50">
                        <Heart className="h-5 w-5 text-danger" fill="currentColor" aria-hidden="true" /> Remove from favorites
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

    if (loading) return <p role="status">Loading favorite cities...</p>;
    if (error) return <p role="alert" className="text-danger">{error}</p>;
    if (!favorites.length) return (
        <div className="rounded-xl border border-dashed bg-white px-6 py-12 text-center sm:py-16">
            <Heart className="h-8 w-8 mx-auto mb-4 text-danger" aria-hidden="true" />
            <h3 className="text-xl">No favorite cities yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm">Click the heart on a city card to save it here.</p>
            <Link to="/" className="btn mt-6 inline-flex">Search for a city</Link>
        </div>
    );

    return (
        <div>
            {mutationError && <p role="alert" className="mb-3 text-danger">{mutationError}</p>}
            <CityCarouselControls cities={favorites} index={currentIndex} onSelect={setIndex}
                placeholder="Search your favorite cities" itemLabel="favorite city" pluralLabel="favorite cities" />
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
