import { useEffect } from "react";
import { TrendingUp, TrendingUpDown, TrendingDown, Scale, X } from "lucide-react";

function ScoreLegend({ open, onClose }) {
    // close when they hit escape
    useEffect(() => {
        function handleKey(e) {
            if (e.key === "Escape") {
                onClose();
            }
        }

        if (open) {
            document.addEventListener("keydown", handleKey);
        }

        return () => document.removeEventListener("keydown", handleKey);
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6"
            onClick={onClose}
        >
            {/* the panel, clicks inside shouldn't close it */}
            <div
                className="relative w-full max-w-lg rounded-xl border border-border bg-white p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-3 top-3 cursor-pointer rounded-full p-1 text-text-secondary transition duration-200 hover:bg-bg hover:text-text-primary"
                >
                    <X className="h-5 w-5" />
                </button>

                <span className="flex items-baseline gap-2">
                    <Scale className="h-6 w-6 translate-y-1 text-text-primary" />
                    <h3 className="mb-3">What your score means</h3>
                </span>

                <div className="grid gap-3">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-2 rounded-lg bg-danger/10 px-3 py-1 text-sm font-medium text-danger">
                            <TrendingDown className="h-4 w-4" />
                            <span className="w-12 whitespace-nowrap">0 - 49</span>
                        </span>

                        <span className="text-sm text-text-secondary">
                            Your income is below the recommended budget
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-2 rounded-lg bg-warning/10 px-3 py-1 text-sm font-medium text-warning">
                            <TrendingUpDown className="h-4 w-4" />
                            <span className="w-12 whitespace-nowrap">50 - 69</span>
                        </span>

                        <span className="text-sm text-text-secondary">
                            Covers the basics with a little room
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-2 rounded-lg bg-success/10 px-3 py-1 text-sm font-medium text-success">
                            <TrendingUp className="h-4 w-4" />
                            <span className="w-12 whitespace-nowrap">70 - 100</span>
                        </span>

                        <span className="text-sm text-text-secondary">
                            Comfortable margin above the basics
                        </span>
                    </div>
                </div>

                <p className="mt-4 text-xs text-text-secondary">
                    Budget comes from the Economic Policy Institute and covers
                    housing, food, transportation, healthcare, and taxes. It does
                    not include restaurant meals, vacations, or savings.
                </p>
            </div>
        </div>
    );
}

export default ScoreLegend;