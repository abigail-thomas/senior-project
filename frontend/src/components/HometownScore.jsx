import {ArrowLeftRight} from "lucide-react";
import { formatDollar, scoreColor, costColor, formatDifference } from "../utils/formatters";
import { categories, monthly, amountFor } from "../utils/epi_categories.js";


function HometownScore( {results} ) {
    const hometown = results.hometown;
    console.log("hometown: ", hometown);

    // if values are null
    if (!hometown || !hometown.breakdown || !results.breakdown) {
        return null;
    }
    const here = results.breakdown;
    const home = hometown.breakdown;

    // remove childcare row for users w 0 children
    const rows = categories
        .map((c) => ({
            label: c.label,
            color: c.color,
            here: amountFor(here, c.key),
            home: amountFor(home, c.key),
        }))
        .filter((r) => r.here || r.home)
        .map((r) => ({
            ...r,
            difference: r.here != null && r.home != null ? r.here - r.home : null,
        }));


    const hereTotal = monthly(here.adjusted_total);
    const homeTotal = monthly(home.adjusted_total);
    const totalDifference = hereTotal - homeTotal;

    return (


        <div className="pt-4 ">
            <div className="flex justify-between border-b border-border pb-2 mb-4 mx-4">


            <div>
                <p className=" text-xs text-text-secondary">
                    {results.location.city}
                </p>
                <p className={`text-2xl font-medium ${scoreColor(results.personalScore)}`}>
                    {results.personalScore ?? "—"}
                </p>
            </div>

            <div>
                <p className="text-xs text-text-secondary">
                    {hometown.name}
                </p>
                <p className={`text-2xl font-medium ${scoreColor(hometown.score)}`}>
                    {hometown.score ?? "—"}
                </p>
            </div>

            <div>
                <p className="text-xs text-text-secondary">Difference</p>
                <p className={`text-2xl font-medium ${
                    results.personalScore == null || hometown.score == null
                        ? "!text-text-secondary"
                        : results.personalScore - hometown.score >= 5
                            ? "!text-success"
                            : results.personalScore - hometown.score <= -5
                                ? "!text-danger"
                                : "!text-warning"
                }`}>
                    {results.personalScore != null && hometown.score != null
                        ? (results.personalScore > hometown.score ? "+" : "") +
                        (results.personalScore - hometown.score).toFixed(1)
                        : "—"}
                </p>
            </div>

            </div>
            <p className="mx-auto ">Your income doesn't go as far in
                {" "}{results.hometown.score < results.personalScore ? results.hometown.name : results.location.city}
                {" "} as it does in {" "}
                {results.hometown.score > results.personalScore ? results.hometown.name : results.location.city}
                {". "}

                {results.personalScore > results.hometown.score
                    ? `Your income goes further in ${results.location.city} than it does at home.`
                    : results.personalScore >= 70
                        ? `However, ${results.location.city} is still an affordable city for you.`
                        : "Consider other cities that better fit your current income."}
            </p>

        </div>
    )
}

export default HometownScore;