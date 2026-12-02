import { formatHousehold } from "../utils/formatters";
import {Landmark, MessageCircleWarning} from 'lucide-react';
import {categories, amountFor} from "../utils/epi_categories.js";
import EmptyState from "./EmptyState.jsx";


function CityBreakdown({ breakdown }) {


    // build the monthly figure for each category
    // housing is the city's rent, everything else is the epi budget
    const amounts = Object.fromEntries(
        categories.map((c) => [c.key, amountFor(breakdown, c.key)])
    );

    // drop anything missing or zero, so a household with no children
    // doesn't get an empty childcare row
    const shown = categories.filter((c) => amounts[c.key]);

    const total = shown.reduce((sum, c) => sum + amounts[c.key], 0);

    return (
        <div className="rounded-xl border border-border bg-white p-4 sm:p-6">
            <span className="flex gap-2 items-baseline">
                <Landmark className="h-6 w-6 text-text-primary translate-y-1"/>
            <h3 className="mb-1">What It Costs to Live Here</h3>
            </span>
            {breakdown && (
                <>
                    <p className="mb-4 text-xs text-text-secondary">
                        Monthly, for {formatHousehold(breakdown.household)} - {breakdown.county.name}
                    </p>

                    {/* one bar showing how the total splits up */}
                    <div className="mb-4 flex h-2.5 overflow-hidden rounded-full">
                        {shown.map((c) => (
                            <div
                                key={c.key}
                                className={c.color}
                                style={{ width: `${(amounts[c.key] / total) * 100}%` }}
                            />
                        ))}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {shown.map((c) => (
                            <div key={c.key}>
                                <p className="flex items-center gap-2 text-xs ">
                            <span
                                className={`inline-block h-2 w-2 rounded-xl ${c.color}`}
                            />
                                    {c.label}
                                </p>
                                <p className="text-base">
                                    ${amounts[c.key].toLocaleString()}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 flex justify-between border-t border-border pt-3">
                        <span className="text-sm text-text-primary">Total</span>
                        <span className="font-medium">
                    ${total.toLocaleString()} / mo
                </span>
                    </div>


                    <p className="mt-3 text-xs ">
                        Rent number is {breakdown.city.name}'s median rent Census data. Remaining values are the {breakdown.county.name} budget from the Economic
                        Policy Institute.
                    </p>
                </>
            )
            }

            {!breakdown && (
                <>
                    <EmptyState
                        icon={<MessageCircleWarning   className="h-6 w-6" aria-hidden="true" />}
                        title="No County data for this place"
                        message={`The Economic Policy Institute doesn't publish figures for this location.`}
                    />
                </>

            )}


        </div>
    );
}

export default CityBreakdown;
