import { BarChart3, Banknote, Building2 } from "lucide-react";

const features = [
    {
        icon: BarChart3,
        title: "Real Comparisons",
        body: "See how housing, goods, and utilities in a city stack up against the national average.",
    },
    {
        icon: Banknote,
        title: "Housing & Income",
        body: "Median rent, home values, and household income pulled straight from Census data.",
    },
    {
        icon: Building2,
        title: "Every U.S. Metro",
        body: "Search any city in the country and get a full breakdown in seconds.",
    },
];

function Features() {
    return (
        <div id="features" className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="">Features</h2>
            <p className="mt-2">
                Everything you need to compare the cost of living, in one place.
            </p>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
                {features.map(({ icon: Icon, title, body }) => (
                    <div key={title} className="card border p-6">
                        <Icon className="h-6 w-6 icon " />
                        <h3 className="mt-4">{title}</h3>
                        <p className="mt-2 text-sm">{body}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Features;