import { useEffect, useRef } from "react";
import { Trash2, X } from "lucide-react";

export default function DeleteReviewModal({
    review,
    cityName,
    pending,
    error,
    onClose,
    onConfirm,
}) {
    const dialogRef = useRef(null);
    const cancelRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;

        dialog.showModal();
        cancelRef.current.focus();
        document.body.style.overflow = "hidden";

        return () => {
            dialog.close();
            document.body.style.overflow = previousOverflow;

            if (previousFocus?.isConnected) {
                previousFocus.focus();
            }
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="delete-review-title"
            aria-describedby="delete-review-description"
            aria-busy={pending}
            onCancel={event => {
                event.preventDefault();
                if (!pending) onClose();
            }}
            onClick={event => {
                const bounds = event.currentTarget.getBoundingClientRect();
                const outside =
                    event.clientX < bounds.left ||
                    event.clientX > bounds.right ||
                    event.clientY < bounds.top ||
                    event.clientY > bounds.bottom;

                if (
                    event.target === event.currentTarget &&
                    outside &&
                    !pending
                ) {
                    onClose();
                }
            }}
            className="fixed inset-0 m-auto max-h-[calc(100dvh-3rem)] w-[calc(100%-3rem)] max-w-lg overflow-y-auto rounded-xl border border-border bg-white p-6 text-text-primary backdrop:bg-black/40"
        >
            <button
                type="button"
                onClick={onClose}
                disabled={pending}
                aria-label="Close"
                className="absolute right-3 top-3 cursor-pointer rounded-full p-1 text-text-secondary transition duration-200 hover:bg-bg hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
                <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="mb-3 flex items-center gap-2 pr-8">
                <Trash2
                    className="h-5 w-5 shrink-0 text-danger"
                    aria-hidden="true"
                />
                <h3 id="delete-review-title">
                    {cityName ? "Delete your previous review?" : "Delete this review?"}
                </h3>
            </div>

            <p
                id="delete-review-description"
                className="text-sm text-text-secondary"
            >
                {cityName
                    ? `To post another review for ${cityName}, delete your previous review first. Your new draft will stay in the form.`
                    : "Your review and its rating will be permanently removed. This cannot be undone."}
            </p>

            <p className="mt-4 max-h-32 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-bg p-3 text-sm">
                {cityName && (
                    <strong className="mb-1 block">
                        {review.rating == null ? "Not rated" : `${review.rating} / 5 stars`}
                    </strong>
                )}
                {review.body}
            </p>

            {error && (
                <p role="alert" className="mt-4 text-sm text-danger!">
                    {error}
                </p>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                    ref={cancelRef}
                    type="button"
                    disabled={pending}
                    onClick={onClose}
                    className="cursor-pointer rounded-xl border border-border bg-white px-4 py-2 font-medium transition duration-300 ease-in-out hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    disabled={pending}
                    onClick={onConfirm}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-danger px-4 py-2 font-medium text-white! hover:bg-danger/90 focus-visible:outline-2 focus-visible:outline-danger disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    {pending ? "Deleting..." : "Delete review"}
                </button>
            </div>
        </dialog>
    );
}