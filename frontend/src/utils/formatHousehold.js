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