import { formatHousehold } from "../utils/formatters";
import {BadgeDollarSign, BuildingComplex, Landmark} from 'lucide-react';

const categories = [
    { key: "housing", label: "Rent", color: "bg-housing" },
    { key: "food", label: "Food", color: "bg-food" },
    { key: "transportation", label: "Transport", color: "bg-transport" },
    { key: "healthcare", label: "Healthcare", color: "bg-health" },
    { key: "childcare", label: "Childcare", color: "bg-childcare" },
    { key: "taxes", label: "Taxes", color: "bg-taxes" },
    { key: "other_necessities", label: "Other", color: "bg-other" },
];

// epi does annual and monthly data, lets get a monthly breakdown for this page
function monthly(annual) {
    if (annual == null) {
        return null;
    }

    return Math.round(annual / 12);
}


function CityBreakdown({ breakdown }) {
    if (!breakdown) {
        return null;
    }

    // build the monthly figure for each category
    // housing is the city's rent, everything else is the epi budget
    const amounts = {
        housing: monthly(breakdown.city.median_rent_yearly),
        food: monthly(breakdown.county.food),
        transportation: monthly(breakdown.county.transportation),
        healthcare: monthly(breakdown.county.healthcare),
        childcare: monthly(breakdown.county.childcare),
        taxes: monthly(breakdown.county.taxes),
        other_necessities: monthly(breakdown.county.other_necessities),
    };

    // drop anything missing or zero, so a household with no children
    // doesn't get an empty childcare row
    const shown = categories.filter((c) => amounts[c.key]);

    const total = shown.reduce((sum, c) => sum + amounts[c.key], 0);

    return (
        <div className="rounded-xl border border-border bg-white p-6">
            <span className="flex gap-2 items-baseline">
                <Landmark className="text-text-primary translate-y-1"/>
            <h3 className="mb-1">What it costs to live here</h3>
            </span>
            <p className="mb-4 text-xs text-text-secondary">
                Monthly, for {formatHousehold(breakdown.household)} &middot;{" "}
                {breakdown.county.name}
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
                Rent number is {breakdown.city.name}&apos;s median rent Census data. Remaining values are the {breakdown.county.name} budget from the Economic
                Policy Institute.
            </p>
        </div>
    );
}

export default CityBreakdown;
