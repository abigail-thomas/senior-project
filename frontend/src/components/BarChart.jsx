import { formatDollar } from "../utils/formatters";
import {ChartColumnBig, House, Landmark, MessageCircleWarning} from "lucide-react";
import EmptyState from "./EmptyState.jsx";
/*
    Two bars comparing the user's salary to the typical household income
    in the city they're looking at.

    Both bars scale against whichever value is larger, so the bigger one
    always reaches full height and the other shows as a proportion of it.
*/

// how tall the taller bar is, in pixels
const BAR_HEIGHT = 140;

function BarChart({ results }) {
    const salary = results.personalSalary;
    const median = results.housing.medianIncome;
    const rec = results.breakdown?.adjusted_total;

    // the chart needs all three numbers
    const hasChartData = salary && median && rec;
    // nothing to compare if we're missing one of them
    if (!salary || !median || !rec) {
    //    return null;
    }

    const max = Math.max(salary, median, rec);
    const difference_local = Math.abs(salary - median);
    const difference_rec = Math.abs(salary - rec);

    return (
        <div className="bg-white rounded-xl p-4 sm:p-6 border border-border">
            <span className="flex gap-2 items-baseline">
                <ChartColumnBig className="h-6 w-6 text-text-primary translate-y-1"/>
            <h3 className="mb-1">Income Comparison</h3>
            </span>

            {hasChartData ? (
                <>
                    <p className="mb-6 text-xs text-text-secondary">
                        Compared to the typical household in {results.location.city} and recommended annual budget.

                    </p>

                    <div className="flex items-end justify-center gap-10">
                        <div className="flex flex-col items-center gap-2">
                    <span className="text-sm font-medium">
                        {formatDollar(salary)}
                    </span>

                            {/* shrink-0 stops flexbox squashing the height we set */}
                            <div
                                className="w-16 shrink-0 rounded-t bg-primary"
                                style={{ height: `${(salary / max) * BAR_HEIGHT}px` }}
                            />

                            <span className="text-xs text-text-secondary">You</span>
                        </div>

                        {median && (
                            <div className="flex flex-col items-center gap-2">
                    <span className="text-sm font-medium">
                        {formatDollar(median)}
                    </span>

                                <div
                                    className="w-16 shrink-0 rounded-t bg-secondary"
                                    style={{ height: `${(median / max) * BAR_HEIGHT}px` }}
                                />

                                <span className="text-xs text-text-secondary">
                        Local median
                    </span>
                            </div>

                        )}

                        <div className="flex flex-col items-center gap-2">
                    <span className="text-sm font-medium">
                        {formatDollar(rec)}
                    </span>

                            {/* shrink-0 stops flexbox squashing the height we set */}
                            <div
                                className="w-16 shrink-0 rounded-t bg-transport"
                                style={{ height: `${(rec / max) * BAR_HEIGHT}px` }}
                            />

                            <span className="text-xs text-text-secondary w-20 text-center">Recommended</span>
                        </div>
                    </div>

                    <p className="mt-5 text-center text-sm text-text-secondary">
                        You earn {formatDollar(difference_local)}{" "}
                        {salary > median ? "more" : "less"} than the average household here
                        and {formatDollar(difference_rec)}{" "}
                        {salary > rec ? "more" : "less"} than the recommended budget here.
                    </p>

                </>
            )
            : (
            // no numbers at all: one friendly message instead of four blanks
            <EmptyState
                icon={<MessageCircleWarning className="h-6 w-6" aria-hidden="true" />}
                title="Not Enough Local Data"
                message={`The Census Bureau doesn't publish housing and income figures for places as small as ${results.location.city}.`}
            />
            )}




        </div>
    );
}

export default BarChart;