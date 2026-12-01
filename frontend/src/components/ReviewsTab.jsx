import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, MessageSquare, Trash2, Star } from "lucide-react";
import DeleteReviewModal from "./DeleteReviewModal.jsx";
import { reviewRequest } from "../utils/api";

const ratingOptions = [
    { value: "", label: "All ratings" },
    ...[5, 4, 3, 2, 1].map(n => ({ value: String(n), label: `${n} ${n === 1 ? "star" : "stars"}` })),
];

const sortOptions = [
    { value: "newest", label: "Newest first" },
    { value: "oldest", label: "Oldest first" },
];

function ReviewDropdown({ label, value, options, onChange, disabled }) {
    const id = useId();
    const trigger = useRef(null);
    const [open, setOpen] = useState(false);
    const expanded = open && !disabled;
    const selected = options.find(option => option.value === value);
    const widestLabel = options.reduce((widest, option) =>
        option.label.length > widest.length ? option.label : widest, "");

    function closeAndFocus() {
        trigger.current.focus();
        setOpen(false);
    }

    return (
        <div className="relative inline-flex items-center gap-2 text-sm"
            onBlur={event => {
                if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
            }}
            onKeyDown={event => {
                if (event.key === "Escape" && expanded) {
                    event.preventDefault();
                    closeAndFocus();
                }
            }}>
            <span id={`${id}-label`}>{label}</span>
            <div className="relative">
                <button ref={trigger} type="button" disabled={disabled}
                    aria-labelledby={`${id}-label ${id}-value`}
                    aria-expanded={expanded}
                    aria-controls={expanded ? `${id}-options` : undefined}
                    onClick={() => {
                        trigger.current.focus();
                        setOpen(!open);
                    }}
                    className="flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl bg-white px-2 text-text-primary shadow-sm transition-colors duration-200 hover:bg-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-secondary disabled:cursor-not-allowed disabled:opacity-50">
                    <span className="grid text-left">
                        <span aria-hidden="true" className="invisible col-start-1 row-start-1">{widestLabel}</span>
                        <span id={`${id}-value`} className="col-start-1 row-start-1">{selected.label}</span>
                    </span>
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
                {expanded && (
                    <ul id={`${id}-options`} aria-labelledby={`${id}-label`}
                        className="absolute right-0 top-full z-20 mt-2 w-full overflow-hidden rounded-xl bg-white py-1 shadow-lg">
                        {options.map(option => (
                            <li key={option.value}>
                                <button type="button"
                                    aria-pressed={option.value === value}
                                    onClick={() => {
                                        closeAndFocus();
                                        onChange(option.value);
                                    }}
                                    className="block w-full cursor-pointer px-2 py-2 text-left text-text-primary transition-colors duration-200 hover:bg-bg focus-visible:bg-bg focus-visible:outline-none aria-pressed:bg-bg">
                                    {option.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

function Stars({ rating }) {
    return (
        <span
            className="inline-flex gap-1 text-warning"
            role="img"
            aria-label={`${rating} out of 5 stars`}
        >
            {[1, 2, 3, 4, 5].map(n => (
                <Star className="h-5 w-5"
                    key={n}
                    fill={n <= rating ? "currentColor" : "none"}
                    aria-hidden="true"
                />
            ))}
        </span>
    );
}

export default function ReviewsTab({ placeId, cityName, onAverageRatingChange }) {
    const [data, setData] = useState({
        results: [],
        count: 0,
        has_next: false,
    });
    const [rating, setRating] = useState(0);
    const [ratingFilter, setRatingFilter] = useState("");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);
    const [version, setVersion] = useState(0);
    const [body, setBody] = useState("");
    const [loading, setLoading] = useState(true);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [reviewToDelete, setReviewToDelete] = useState(null);
    const [deleteError, setDeleteError] = useState("");
    const [deleteBeforePosting, setDeleteBeforePosting] = useState(false);

    const token = localStorage.getItem("authToken");

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            setLoading(true);
            setError("");

            try {
                const result = await reviewRequest(placeId, {
                    page,
                    sort,
                    ratingFilter,
                    signal: controller.signal,
                });

                if (!controller.signal.aborted) {
                    setData(result);
                    onAverageRatingChange(placeId, result.average_rating);
                    setPage(result.page);
                }
            } catch (e) {
                if (!controller.signal.aborted) {
                    setError(e.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        load();
        return () => controller.abort();
    }, [placeId, page, version, token, sort, ratingFilter, onAverageRatingChange]);

    async function submit(event) {
        event.preventDefault();
        setPending(true);
        setError("");
        setNotice("");

        try {
            await reviewRequest(placeId, {
                method: "POST",
                body: body.trim(),
                rating,
            });

            setBody("");
            setRating(0);
            setPage(1);
            setVersion(v => v + 1);
            setNotice("Your review has been posted.");
        } catch (e) {
            if (e.existingReview) {
                setDeleteError("");
                setDeleteBeforePosting(true);
                setReviewToDelete(e.existingReview);
            } else {
                setError(e.message);
            }
        } finally {
            setPending(false);
        }
    }

    async function remove() {
        if (pending || !reviewToDelete) return;

        const id = reviewToDelete.id;
        setDeleteError("");
        setPending(true);
        setError("");
        setNotice("");

        try {
            await reviewRequest(placeId, {
                method: "DELETE",
                reviewId: id,
            });

            setVersion(v => v + 1);
            setNotice(
                deleteBeforePosting
                    ? "Your previous review was deleted. You can now post your new review."
                    : "Your review has been deleted."
            );
            setReviewToDelete(null);
        } catch (e) {
            setDeleteError(e.message);
        } finally {
            setPending(false);
        }
    }

    return (
        <section
            className="space-y-6"
            aria-label={`Reviews of ${cityName}`}
        >
            {reviewToDelete && (
                <DeleteReviewModal
                    review={reviewToDelete}
                    cityName={deleteBeforePosting ? cityName : undefined}
                    pending={pending}
                    error={deleteError}
                    onClose={() => {
                        if (!pending) setReviewToDelete(null);
                    }}
                    onConfirm={remove}
                />
            )}

            <div className="rounded-xl border border-border bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3">
                    <MessageSquare
                        className="h-6 w-6 text-text-primary"
                        aria-hidden="true"
                    />
                    <h2 className="text-2xl!">Life in {cityName}</h2>

                    {!loading && (
                        <span className="inline-flex items-center gap-2 rounded-full bg-bg px-3 py-2 text-sm">
                            <Star
                                className="h-4 w-4 text-warning"
                                fill="currentColor"
                                aria-hidden="true"
                            />
                            {data.average_rating == null ? (
                                "No ratings yet"
                            ) : (
                                <>
                                    <strong>
                                        {Number(data.average_rating).toFixed(1)} / 5
                                    </strong>
                                    <span className="text-text-secondary">
                                        ({data.rating_count}{" "}
                                        {data.rating_count === 1
                                            ? "rating"
                                            : "ratings"})
                                    </span>
                                </>
                            )}
                        </span>
                    )}
                </div>

                <p className="mt-2 text-text-secondary">
                    Share your experience with housing, local costs,
                    neighborhoods, and everyday life.
                </p>

                {token ? (
                    <form onSubmit={submit} className="mt-6 space-y-3">
                        <fieldset disabled={pending}>
                            <legend className="mb-2 font-medium">
                                Your rating (required)
                            </legend>

                            <div className="flex items-center gap-2">
                                {[1, 2, 3, 4, 5].map(n => (
                                    <label
                                        key={n}
                                        className="cursor-pointer rounded-lg p-1 hover:bg-bg focus-within:outline-2 focus-within:outline-primary"
                                    >
                                        <input
                                            type="radio"
                                            name="rating"
                                            value={n}
                                            checked={rating === n}
                                            onChange={() => setRating(n)}
                                            required
                                            className="sr-only"
                                            aria-label={`${n} ${
                                                n === 1 ? "star" : "stars"
                                            }`}
                                        />
                                        <Star
                                            className="h-7 w-7 text-warning"
                                            fill={
                                                n <= rating
                                                    ? "currentColor"
                                                    : "none"
                                            }
                                            aria-hidden="true"
                                        />
                                    </label>
                                ))}

                                <span className="text-sm text-text-secondary">
                                    {rating
                                        ? `${rating} / 5`
                                        : "Select 1–5 stars"}
                                </span>
                            </div>
                        </fieldset>

                        <label
                            htmlFor="city-review"
                            className="block font-medium"
                        >
                            Write a review (required)
                        </label>

                        <textarea
                            id="city-review"
                            value={body}
                            onChange={e => setBody(e.target.value)}
                            required
                            maxLength={2000}
                            rows={5}
                            disabled={pending}
                            placeholder="What should someone know before moving here?"
                            className="w-full resize-y rounded-xl border border-border bg-bg p-4 focus:outline-2 focus:outline-primary"
                        />

                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm text-text-secondary">
                                {body.length}/2,000 characters · Posted
                                publicly with your username
                            </span>

                            <button
                                type="submit"
                                disabled={pending || !body.trim() || !rating}
                                className="btn shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {pending ? "Saving..." : "Post review"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <p className="mt-5 rounded-xl bg-bg p-4">
                        <Link
                            to="/auth"
                            className="font-medium text-primary underline transition duration-300 ease-in-out hover:text-secondary"
                        >
                            Sign in
                        </Link>{" "}
                        to share your thoughts. Everyone can read reviews.
                    </p>
                )}
            </div>

            <p role="status" className="text-success!">
                {notice}
            </p>

            {error && (
                <div role="alert" className="text-danger!">
                    {error}{" "}
                    <button
                        type="button"
                        onClick={() => setVersion(v => v + 1)}
                        className="underline cursor-pointer transition-opacity duration-300 ease-in-out hover:opacity-80"
                    >
                        Refresh reviews
                    </button>
                </div>
            )}

            <div aria-busy={loading} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h3 className="text-xl!">
                        Community reviews {!loading && `(${data.count})`}
                    </h3>

                    <div className="flex flex-wrap gap-3">
                        <ReviewDropdown
                            label="Rating"
                            value={ratingFilter}
                            options={ratingOptions}
                            disabled={pending}
                            onChange={value => {
                                setRatingFilter(value);
                                setPage(1);
                            }}
                        />
                        <ReviewDropdown
                            label="Sort by"
                            value={sort}
                            options={sortOptions}
                            disabled={pending}
                            onChange={value => {
                                setSort(value);
                                setPage(1);
                            }}
                        />
                    </div>
                </div>

                {loading ? (
                    <p role="status">Loading reviews...</p>
                ) : error && !data.results.length ? null : (
                    data.results.length === 0 ? (
                        <p className="rounded-xl border border-border bg-white p-8 text-text-secondary">
                            {ratingFilter
                                ? "No reviews match this rating."
                                : `No reviews yet. Be the first to share your experience in ${cityName}.`}
                        </p>
                    ) : (
                        data.results.map(review => (
                            <article
                                key={review.id}
                                className="rounded-xl border border-border bg-white p-6"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className="font-semibold break-all">
                                            {review.username}
                                        </p>
                                        <time
                                            dateTime={review.created_at}
                                            className="text-sm text-text-secondary"
                                        >
                                            {new Date(
                                                review.created_at
                                            ).toLocaleDateString(undefined, {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                            })}
                                        </time>
                                    </div>

                                    {review.is_owner && (
                                        <button
                                            type="button"
                                            disabled={pending}
                                            onClick={() => {
                                                setDeleteError("");
                                                setDeleteBeforePosting(false);
                                                setReviewToDelete(review);
                                            }}
                                            aria-label="Delete your review"
                                            className="flex items-center gap-1 text-sm text-danger! cursor-pointer transition-opacity duration-300 ease-in-out hover:opacity-80 disabled:opacity-50"
                                        >
                                            <Trash2 className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            Delete
                                        </button>
                                    )}
                                </div>

                                <div className="mt-3">
                                    {review.rating == null ? (
                                        <span className="text-sm text-text-secondary">
                                            Not rated
                                        </span>
                                    ) : (
                                        <Stars rating={review.rating} />
                                    )}
                                </div>

                                <p className="mt-4 whitespace-pre-wrap break-words">
                                    {review.body}
                                </p>
                            </article>
                        ))
                    )
                )}

                {!loading && !error && data.count > 0 && (
                    <div className="flex items-center justify-center gap-4">
                        <button
                            type="button"
                            disabled={page === 1 || pending}
                            onClick={() => setPage(p => p - 1)}
                            className="btn disabled:opacity-50"
                        >
                            Previous
                        </button>

                        <span
                            role="status"
                            className="text-sm text-text-secondary"
                        >
                            Showing {data.range_start}–{data.range_end} of{" "}
                            {data.count} reviews
                        </span>

                        <button
                            type="button"
                            disabled={!data.has_next || pending}
                            onClick={() => setPage(p => p + 1)}
                            className="btn disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </section>
    );
}