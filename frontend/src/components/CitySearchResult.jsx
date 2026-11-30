import { Star } from 'lucide-react';

export default function CitySearchResult({ city }) {
    const averageRating = city.average_rating;

    return (
        <span className="inline-flex flex-wrap items-baseline gap-x-2">
            <span>{city.name}, {city.state}</span>
            {Number.isFinite(averageRating) && (
                <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-text-secondary">
                    <Star size={13} className="fill-warning text-warning" aria-hidden="true" />
                    <span className="sr-only">Average rating </span>
                    {averageRating.toFixed(1)}
                    <span className="sr-only"> out of 5</span>
                </span>
            )}
        </span>
    );
}
