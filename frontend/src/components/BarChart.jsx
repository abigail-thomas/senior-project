import { formatDollar } from "../utils/formatters";
import {ChartColumnBig, Landmark} from "lucide-react";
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

    // nothing to compare if we're missing either side
    if (!salary || !median) {
        return null;
    }

    const max = Math.max(salary, median);
    const difference = Math.abs(salary - median);

    return (
        <div className="bg-white rounded-xl p-6 border border-border">
            <span className="flex gap-2 items-baseline">
                <ChartColumnBig className="text-text-primary translate-y-1"/>
            <h3 className="mb-1">Income Comparison</h3>
            </span>

            <p className="mb-6 text-xs text-text-secondary">
                Compared to the typical household in {results.location.city}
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
            </div>

            {/* the bars can look similar, so say the gap plainly */}
            <p className="mt-5 text-center text-sm text-text-secondary">
                You earn {formatDollar(difference)}{" "}
                {salary > median ? "more" : "less"} than the average household here.
            </p>
        </div>
    );
}

export default BarChart;