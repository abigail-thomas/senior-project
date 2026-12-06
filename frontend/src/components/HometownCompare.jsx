/*
 this compares the city breakdown for epi
  budget but with hometown and recommended
*/
import {ArrowLeftRight, MessageCircleWarning, MoveRight} from "lucide-react";
import { formatDollar, scoreColor, costColor, formatDifference } from "../utils/formatters";
import { categories, amountFor } from "../utils/epi_categories.js";

import { Link } from "react-router-dom";
import EmptyState from "./EmptyState.jsx";

function HometownCompare({ results }) {
    const hometown = results.hometown;
    console.log("hometown: ", hometown);


    const here = results.breakdown;
    const home = hometown.breakdown;

    console.log(hometown.place_ID, "", results.location.placeId);


    // remove childcare  row for users w 0 children
    const rows = categories
        .map((c) => ({
            key: c.key,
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

    // totals: only add up categories both cities have, so it's a fair comparison
    let hereTotal = 0;
    let homeTotal = 0;
    const leftOut = []; // categories missing for one of the cities, ex: ["Rent/Housing"]

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (row.here != null && row.home != null) {
            hereTotal += row.here;
            homeTotal += row.home;
        } else {
            leftOut.push(row.label);
        }
    }

    const totalDifference = hereTotal - homeTotal;

        return(
            <div>



            {results && here && (
                <>

                    <div className="flex flex-col gap-2 pb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                        <div className="min-w-0">
                    <span className="flex items-baseline gap-2">
                        <ArrowLeftRight className="h-6 w-6 shrink-0 translate-y-1 text-text-primary" />
                        <h3 className="mb-1">{results.location.city} vs {hometown.name}</h3>
                    </span>
                            <p className="text-xs text-text-secondary">
                                Monthly costs comparison for same household size.
                            </p>
                        </div>

                        <Link
                            to="/compare"
                            className="group inline-flex shrink-0 items-center gap-1 self-start text-sm font-medium text-primary transition duration-300 ease-in-out hover:text-secondary whitespace-nowrap sm:mt-1"
                        >
                            Compare Other Cities
                            <MoveRight className="h-4 w-4 transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                        </Link>
                    </div>




                    {/* breakdown */}
                    <div className={`grid grid-cols-4 gap-4 pt-4 pb-2 text-xs text-text-secondary`}>
                        <span></span>
                        <span className="text-right">{results.location.city}</span>
                        <span className="text-right">{hometown.name}</span>
                        <span className="text-right">Difference</span>
                    </div>

                    <div className="grid gap-2">
                        {rows.map((row) => (
                            <div
                                key={row.label}
                                className={`grid grid-cols-4  gap-4 border-b border-border pb-2 text-sm`}
                            >
                        <span className="flex items-center gap-2 text-text-secondary">
                            <span className={`inline-block h-2 w-2 rounded-xl shrink-0  ${row.color}`}/>
                            {row.label}
                        </span>

                                <span className="text-right">{formatDollar(row.here)}</span>
                                <span className="text-right">{formatDollar(row.home)}</span>

                                {/*{hasSpending && (
                            <span className="text-right text-text-secondary">
                                {row.spend != null ? formatDollar(row.spend) : "—"}
                            </span>
                        )}*/}

                                <span className={`text-right ${costColor(row.difference)}`}>
                            {formatDifference(row.difference)}
                        </span>
                            </div>
                        ))}
                    </div>

                    {/* total */}
                    <div className="grid grid-cols-4 gap-4 pt-3 text-sm font-semibold text-text-primary">
                        <span>Total</span>
                        <span className="text-right">{formatDollar(hereTotal)}</span>
                        <span className="text-right">{formatDollar(homeTotal)}</span>
                        <span className={`text-right ${costColor(totalDifference)}`}>
                    {formatDifference(totalDifference)} overall <br/> <span className=" font-light !text-text-primary">than your hometown</span>
                </span>
                    </div>

                    {/* explain anything the total skipped */}
                    {leftOut.length > 0 && (
                        <p className="mt-2 text-xs text-text-secondary">
                            *The total doesn't include {leftOut.join(", ")}, since it isn't available for both cities.
                        </p>
                    )}



                </>
            )}
            {!results || !here && (
                <>
                    <span className="flex items-baseline gap-2">
                        <ArrowLeftRight className="h-6 w-6 shrink-0 translate-y-1 text-text-primary" />
                        <h3 className="mb-1">Comparison Breakdown</h3>
                    </span>
                    <EmptyState
                        icon={<MessageCircleWarning
                            className="h-6 w-6" aria-hidden="true" />}
                        title="No County data for this place"
                        message={`The Economic Policy Institute doesn't publish figures for this location.`}
                    />
                </>
            )}

            </div>

);

}


export default HometownCompare;