import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, MoveRight, Star } from 'lucide-react';
import CityCarouselControls from './CityCarouselControls';
import { getMyReviews } from '../utils/api';

export default function MyReviews() {
    const [reviews, setReviews] = useState(null);
    const [error, setError] = useState('');
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        getMyReviews(controller.signal).then(data => {
            if (!controller.signal.aborted) setReviews(data);
        }).catch(() => {
            if (!controller.signal.aborted) setError("Couldn't load your reviews. Refresh to try again.");
        });

        return () => controller.abort();
    }, []);

    if (error) return <p role="alert" className="text-danger">{error}</p>;
    if (!reviews) return <p role="status">Loading your reviews...</p>;
    if (!reviews.length) return (
        <div className="rounded-xl border border-dashed bg-white px-6 py-12 text-center sm:py-16">
            <MessageSquare className="h-8 w-8 mx-auto mb-4 text-primary" aria-hidden="true" />
            <h3 className="text-xl">No reviews yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm">Post a review.</p>
            <Link to="/" className="btn mt-6 inline-flex">Search for a city</Link>
        </div>
    );

    const review = reviews[index];
    const { city, rating, body, created_at: createdAt } = review;

    return (
        <div>
            <CityCarouselControls cities={reviews.map(review => review.city)} index={index} onSelect={setIndex}
                placeholder="Search your reviewed cities" itemLabel="review" pluralLabel="reviewed cities" />
            <article className="rounded-xl border bg-white">
                <div className="p-6">
                    <h3 className="text-xl">{city.name}, {city.state}</h3>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                        <span className="inline-flex flex-wrap items-center gap-2 font-semibold text-text-primary">
                            {rating == null ? 'Not rated' : (
                                <>
                                    <span className="inline-flex gap-1" aria-hidden="true">
                                        {Array.from({ length: rating }, (_, index) => (
                                            <Star key={index} className="h-4 w-4 fill-warning text-warning" />
                                        ))}
                                    </span>
                                    {rating} out of 5 stars
                                </>
                            )}
                        </span>
                        <time dateTime={createdAt} className="text-text-secondary">
                            {new Date(createdAt).toLocaleDateString(undefined, {
                                year: 'numeric', month: 'short', day: 'numeric',
                            })}
                        </time>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap wrap-anywhere">{body}</p>
                </div>
                <div className="flex justify-end p-4 pt-0">
                    <Link to={`/city/${encodeURIComponent(city.place_ID)}?tab=reviews`}
                        className="group flex items-center gap-2 border rounded-xl text-text-primary px-4 py-2 text-sm transition duration-300 ease-in-out hover:border-primary hover:text-primary">
                        View details
                        <MoveRight aria-hidden="true" className="w-4 h-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                    </Link>
                </div>
            </article>
        </div>
    );
}
