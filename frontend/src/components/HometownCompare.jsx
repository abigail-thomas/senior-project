/*
 this compares the city breakdown for epi
  budget but with hometown and recommended
*/
import {ArrowLeftRight} from "lucide-react";
import { formatDollar, scoreColor, costColor, formatDifference } from "../utils/formatters";
import { categories, monthly, amountFor } from "../utils/epi_categories.js";



function HometownCompare({ results }) {
    const hometown = results.hometown;
    console.log("hometown: ", hometown);

    // if values are null
    if (!hometown || !hometown.breakdown || !results.breakdown) {
        return null;
    }
    const here = results.breakdown;
    const home = hometown.breakdown;

    // personal spending habits
    const spending = results.spending;
    console.log(hometown.place_ID, "", results.location.placeId);

    // only show the spending column if they filled any of it in
    const hasSpending =
        spending &&
        Object.values(spending).some((v) => v != null);

    // remove childcare  row for users w 0 children
    // and spending if not filled in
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
            spend: spending ? spending[r.key] : null,
        }));


    const hereTotal = monthly(here.adjusted_total);
    const homeTotal = monthly(home.adjusted_total);
    const totalDifference = hereTotal - homeTotal;
    //const cols = hasSpending ? "grid-cols-5" : "grid-cols-4";

        return(

        <div className="">

            <div className="lg:flex justify-between pb-4 ">
                <div>
                    <span className="flex items-baseline gap-2">
                        <ArrowLeftRight className="translate-y-1 text-text-primary"/>
                        <h3>{results.location.city} vs {hometown.name}</h3>
                    </span>
                    <p className=" text-xs text-text-secondary">
                        Monthly costs comparison for same household size
                    </p>
                </div>


            </div>




            {/* breakdown */}
            <div className={`grid grid-cols-4 gap-4 pt-4 pb-2 text-xs text-text-secondary`}>
                <span></span>
                <span className="text-right">{results.location.city}</span>
                <span className="text-right">{hometown.name}</span>
                {hasSpending && <span className="text-right">Current Spending</span>}
                <span className="text-right">Difference</span>
            </div>

            <div className="grid gap-2">
                {rows.map((row) => (
                    <div
                        key={row.label}
                        className={`grid grid-cols-4  gap-4 border-b border-border pb-2 text-sm`}
                    >
                        <span className="flex items-center gap-2 text-text-secondary">
                            <span className={`inline-block h-2 w-2 rounded-xl ${row.color}`}/>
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



            <button className="btn mt-8 ">
                <a href="/budget">Begin Budgeting</a>
            </button>



        </div>
);

}


export default HometownCompare;