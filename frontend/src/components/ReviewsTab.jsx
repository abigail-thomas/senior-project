import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Trash2 } from "lucide-react";
import { reviewRequest } from "../utils/api";

export default function ReviewsTab({ placeId, cityName }) {
    const [data, setData] = useState({ results: [], count: 0, has_next: false });
    const [page, setPage] = useState(1);
    const [version, setVersion] = useState(0);
    const [body, setBody] = useState("");
    const [loading, setLoading] = useState(true);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const token = localStorage.getItem("authToken");

    useEffect(() => {
        const controller = new AbortController();
        async function load() {
            setLoading(true);
            setError("");
            try {
                setData(await reviewRequest(placeId, { page, signal: controller.signal }));
            } catch (e) {
                if (!controller.signal.aborted) setError(e.message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }
        load();
        return () => controller.abort();
    }, [placeId, page, version, token]);

    async function submit(event) {
        event.preventDefault();
        setPending(true);
        setError("");
        setNotice("");
        try {
            await reviewRequest(placeId, { method: "POST", body: body.trim() });
            setBody("");
            setPage(1);
            setVersion(v => v + 1);
            setNotice("Your review has been posted.");
        } catch (e) { setError(e.message); }
        finally { setPending(false); }
    }

    async function remove(id) {
        if (!window.confirm("Delete this review?")) return;
        setPending(true);
        setError("");
        setNotice("");
        try {
            await reviewRequest(placeId, { method: "DELETE", reviewId: id });
            if (data.results.length === 1 && page > 1) setPage(p => p - 1);
            setVersion(v => v + 1);
            setNotice("Your review has been deleted.");
        } catch (e) { setError(e.message); }
        finally { setPending(false); }
    }

    return (
        <section className="space-y-6" aria-label={`Reviews of ${cityName}`}>
            <div className="rounded-2xl border border-border bg-white p-6 sm:p-8">
                <div className="flex items-center gap-3">
                    <MessageSquare className="text-primary" aria-hidden="true" />
                    <h2 className="text-2xl!">Life in {cityName}</h2>
                </div>
                <p className="mt-2 text-text-secondary">Share your experience with housing, local costs, neighborhoods, and everyday life.</p>
                {token ? (
                    <form onSubmit={submit} className="mt-6 space-y-3">
                        <label htmlFor="city-review" className="block font-medium">Write a review</label>
                        <textarea id="city-review" value={body} onChange={e => setBody(e.target.value)}
                            required maxLength={2000} rows={5} disabled={pending}
                            placeholder="What should someone know before moving here?"
                            className="w-full resize-y rounded-xl border border-border bg-bg p-4 focus:outline-2 focus:outline-primary" />
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-sm text-text-secondary">{body.length}/2,000 characters · Posted publicly with your username</span>
                            <button type="submit" disabled={pending || !body.trim()} className="btn shrink-0 disabled:opacity-50 disabled:cursor-not-allowed">
                                {pending ? "Saving..." : "Post review"}
                            </button>
                        </div>
                    </form>
                ) : (
                    <p className="mt-5 rounded-xl bg-bg p-4"><Link to="/auth" className="font-medium text-primary underline">Sign in</Link> to share your thoughts. Everyone can read reviews.</p>
                )}
            </div>
            <p role="status" className="text-success!">{notice}</p>
            {error && <div role="alert" className="text-danger!">{error} <button type="button" onClick={() => setVersion(v => v + 1)} className="underline cursor-pointer">Refresh reviews</button></div>}
            <div aria-busy={loading} className="space-y-4">
                <h3 className="text-xl!">Community reviews {!loading && `(${data.count})`}</h3>
                {loading ? <p role="status">Loading reviews...</p> : error && !data.results.length ? null : data.results.length === 0 ? (
                    <p className="rounded-2xl border border-border bg-white p-8 text-text-secondary">No reviews yet. Be the first to share your experience in {cityName}.</p>
                ) : data.results.map(review => (
                    <article key={review.id} className="rounded-2xl border border-border bg-white p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div><p className="font-semibold break-all">{review.username}</p>
                                <time dateTime={review.created_at} className="text-sm text-text-secondary">{new Date(review.created_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</time>
                            </div>
                            {review.is_owner && <button type="button" disabled={pending} onClick={() => remove(review.id)} aria-label="Delete your review" className="flex items-center gap-1 text-sm text-danger! cursor-pointer disabled:opacity-50"><Trash2 size={16} aria-hidden="true" /> Delete</button>}
                        </div>
                        <p className="mt-4 whitespace-pre-wrap break-words">{review.body}</p>
                    </article>
                ))}
                {!loading && (page > 1 || data.has_next) && <div className="flex items-center justify-center gap-4">
                    <button type="button" disabled={page === 1 || pending} onClick={() => setPage(p => p - 1)} className="btn disabled:opacity-50">Previous</button>
                    <span>Page {page}</span>
                    <button type="button" disabled={!data.has_next || pending} onClick={() => setPage(p => p + 1)} className="btn disabled:opacity-50">Next</button>
                </div>}
            </div>
        </section>
    );
}
