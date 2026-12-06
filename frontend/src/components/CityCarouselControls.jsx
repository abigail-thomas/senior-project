import { useId, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';

function normalizeSearch(value) {
    return value.toLowerCase().replace(/,/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function CityCarouselControls({ cities, index, onSelect, placeholder, itemLabel, pluralLabel }) {
    const id = useId();
    const [query, setQuery] = useState('');
    const [showResults, setShowResults] = useState(false);
    const city = cities[index];
    const search = normalizeSearch(query);
    const filteredCities = cities.filter(city =>
        normalizeSearch(`${city.name} ${city.state}`).includes(search)
    );

    function jumpToCity(city) {
        onSelect(cities.findIndex(item => item.place_ID === city.place_ID));
        setQuery('');
        setShowResults(false);
    }

    return (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div className="relative w-full sm:max-w-md"
                onBlur={event => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setShowResults(false);
                }}>
                <label htmlFor={`${id}-search`} className="mb-2 block text-sm font-semibold text-text-primary">
                    Jump to city
                </label>
                <div className="relative">
                    <Search aria-hidden="true" className="h-5 w-5 pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                    <input id={`${id}-search`} type="search" value={query}
                        placeholder={placeholder}
                        autoComplete="off"
                        aria-controls={showResults ? `${id}-results` : undefined}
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
                    <div id={`${id}-results`} className="absolute top-full z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border bg-white shadow-lg">
                        {filteredCities.length ? (
                            <ul aria-label={`Matching ${pluralLabel}`}>
                                {filteredCities.map(savedCity => (
                                    <li key={savedCity.place_ID}>
                                        <button type="button" onClick={() => jumpToCity(savedCity)}
                                            className="block w-full cursor-pointer px-4 py-3 text-left text-text-primary transition-colors duration-200 hover:bg-bg">
                                            {savedCity.name}, {savedCity.state}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : <p role="status" className="px-4 py-3 text-sm">No {pluralLabel} match your search.</p>}
                    </div>
                )}
            </div>
            <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
                <p aria-live="polite">{city.name}, {city.state} · {index + 1} of {cities.length}</p>
                <div className="flex gap-2">
                    <button type="button" aria-label={`Previous ${itemLabel}`} disabled={index === 0}
                        onClick={() => onSelect(index - 1)}
                        className="rounded-xl border bg-white p-2 cursor-pointer text-text-primary transition duration-300 ease-in-out hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed">
                        <ChevronLeft aria-hidden="true" className="h-5 w-5" />
                    </button>
                    <button type="button" aria-label={`Next ${itemLabel}`} disabled={index === cities.length - 1}
                        onClick={() => onSelect(index + 1)}
                        className="rounded-xl border bg-white p-2 cursor-pointer text-text-primary transition duration-300 ease-in-out hover:border-primary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed">
                        <ChevronRight aria-hidden="true" className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
