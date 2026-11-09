export const categories = [
    { key: "housing", label: "Rent/Housing", color: "bg-housing" },
    { key: "food", label: "Food & Groceries", color: "bg-food" },
    { key: "transportation", label: "Gas & Auto", color: "bg-transport" },
    { key: "healthcare", label: "Healthcare", color: "bg-health" },
    { key: "childcare", label: "Childcare", color: "bg-childcare" },
    { key: "taxes", label: "Taxes", color: "bg-taxes" },
    { key: "other_necessities", label: "Other", color: "bg-other" },
];
export function monthly(annual) {
    if (annual == null) {
        return null;
    }

    return Math.round(annual / 12);
}


// pulls one category's monthly figure out of a breakdown
// housing is the city's own rent, everything else is the county budget
export function amountFor(breakdown, key) {
    if (!breakdown) {
        return null;
    }

    if (key === "housing") {
        return monthly(breakdown.city.median_rent_yearly);
    }

    return monthly(breakdown.county[key]);
}


