
/*
    Some format functions that will really help to keep code looking clean by avoiding repeats.
    These format the data if they pass the data null checks.
*/
export function formatRPP(value) {
    if (value == null) {
        return {
            percent: "N/A",
            direction: "Data not available" ,
            color: "text-text-secondary",
        };
    }
    const percent = Math.abs(value - 100).toFixed(2) + "%";
    const direction = value < 100 ? "below the National average" : "above the National average";

    let color;
    if (value < 100) {
        color = "!text-success";
    } else if (value <= 110) {
        color = "!text-warning";
    } else {
        color = "!text-danger";
    }

    return { percent, direction, color};
    // return `${Math.abs(value - 100).toFixed(2)}% ${value <= 100 ? " below " : " above "} the national average`;
}


export function formatDollar(value) {
    return value != null ? `$${value.toLocaleString()}` : "N/A";
}

export function formatPercent(value) {
    if (value == null) {
        return { percent: "N/A", color: "!text-text-secondary" };
    }

    let color;
    if (value < 30) {
        color = "!text-success";
    } else if (value <= 50) {
        color = "!text-warning";
    } else {
        color = "!text-danger";
    }

    return { percent: `${value}%`, color };}

// "2p1c" becomes "2 adults, 1 child"
export function formatHousehold(code) {
    if (!code) {
        return "1 adult";
    }

    const adults = Number(code[0]);
    const children = Number(code[2]);

    const adultText = `${adults} ${adults === 1 ? "adult" : "adults"}`;

    if (children === 0) {
        return adultText;
    }

    return `${adultText}, ${children} ${children === 1 ? "child" : "children"}`;
}

// the 0-100 affordability score
// higher is better here, unlike rent burden
export function scoreColor(score) {
    if (score == null) {
        return "!text-text-secondary";
    }

    if (score <= 49) {
        return "!text-danger";
    }

    if (score <= 69) {
        return "!text-warning";
    }

    return "!text-success";
}

// for costs, where higher here means more expensive
export function costColor(difference) {
    if (difference == null) {
        return "";
    }

    return difference < 0 ? "!text-success" : "!text-danger";
}

// "+$144" or "-$31"
export function formatDifference(difference) {
    if (difference == null) {
        return "—";
    }

    return formatDollar(Math.abs(difference) + (difference < 0 ? " less " : " more"));
}