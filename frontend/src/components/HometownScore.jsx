import {ArrowLeftRight, Scale, Gauge, MessageCircleWarning  } from "lucide-react";
import { formatDollar, scoreColor, costColor, formatDifference } from "../utils/formatters";
import { categories, monthly, amountFor } from "../utils/epi_categories.js";

import EmptyState from "./EmptyState.jsx";

function HometownScore( {results} ) {
    const hometown = results.hometown;
    console.log("hometown: ", hometown);

    // if values are null
    if (!hometown || !hometown.breakdown || !results.breakdown) {
        return null;
    }
    const here = results.breakdown;
    const home = hometown.breakdown;

    if (results.personalScore == null || hometown.score == null) {
        // name whichever city is missing its score
        let missingCity = results.location.city;
        if (results.personalScore) {
            missingCity = hometown.name;
        }

        return (
            <EmptyState
                icon={<MessageCircleWarning   className="h-6 w-6" aria-hidden="true" />}
                title="Can't compare scores yet"
                message={`There isn't enough housing or budget data for ${missingCity} to calculate a score, so these cities can't be compared.`}
            />
        );
    }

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

    function scoreMessage(here, home, cityName, hometown) {
        // this city is better than home
        if (here > home) {
            // city you searched is good for you
            if (here >= 70) {
                if (here>=90) {
                    return `
                    Your income goes further in ${cityName} than it does at home and fits your preferences very well. Consider adding ${cityName} to your favorites.`;
                }
                return `
                    Your income goes further in ${cityName} than it does at home.`;
            }

            // this city is okay for you, but search for other options too
            if (here >= 50) {
                return `
                    Your income goes further in ${cityName} than it does at home, 
                    but does not leave you much extra spending room. 
                     ${cityName} would still cover your basics though.`;
            }
            else {
                return `
                    Your income goes further in ${cityName} than it does at home,
                    but does not cover the basics. You may want to consider other options.`;
            }
        }
        // home is more affordable
        if (home > here) {
            return `Your income goes further at ${hometown.name} than it does at ${cityName}. Consider other cities that better fit your current income.`;
        }
        return 'This is your hometown.'



    }

    return (


        <div className="pt-4 ">
            <div className="flex justify-between border-b border-border pb-2 mb-4 mx-4 text-center">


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
            <p className="mx-auto ">

                {scoreMessage(results.personalScore, results.hometown.score, results.location.city, hometown)}
            </p>

        </div>
    )
}

export default HometownScore;