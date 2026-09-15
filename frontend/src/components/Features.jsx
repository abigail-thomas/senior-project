import { BarChart3, Banknote, Building2 } from "lucide-react";

function Features() {
    return (
        <div id="features" className="mx-auto max-w-6xl px-6 py-20">
            <h2 className="">Features</h2>
            <p className="mt-2">
                Everything you need to compare the cost of living, in one place.
            </p>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
                    <div className="card scale border p-6">
                        <BarChart3 className="h-6 w-6 icon " />
                        <h3 className="mt-4">Real Comparisons</h3>
                        <p className="mt-2 text-sm">See how housing, goods, and utilities in a city stack up against the national average.</p>
                    </div>
                    <div className="card scale border p-6">
                        <Banknote className="h-6 w-6 icon " />
                        <h3 className="mt-4">Housing & Income</h3>
                        <p className="mt-2 text-sm">Median rent, home values, and household income pulled straight from Census data.</p>
                    </div>
                    <div className="card scale border p-6">
                        <Building2 className="h-6 w-6 icon " />
                        <h3 className="mt-4">Every U.S. Metro</h3>
                        <p className="mt-2 text-sm">Search any city in the country and get a full breakdown in seconds.</p>
                    </div>

            </div>
        </div>
    );
}

export default Features;