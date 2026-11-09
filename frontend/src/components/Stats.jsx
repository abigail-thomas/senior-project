import { BarChart3, Banknote, Building2 } from "lucide-react";

function Stats() {
    return (
        <div className="bg-bg border-t border-border py-20">
            <div id="" className=" mx-auto max-w-6xl py-20">

                <h2 className=""></h2>
                <p className="mt-2">
                </p>


                <div className="mt-8 grid gap-6 md:grid-cols-3">
                    <div className="card scale border p-6 cursor-default">
                        <Building2 className="h-6 w-6 icon " />
                        <h3 className="mt-4">Every U.S. City and Town</h3>
                        <p className="mt-2 text-sm">Over 32,000 places, including the small towns and unincorporated communities most tools leave out.</p>
                    </div>
                    <div className="card scale border p-6 cursor-default">
                        <Banknote className="h-6 w-6 icon " />
                        <h3 className="mt-4">Housing & Income</h3>
                        <p className="mt-2 text-sm">Median rent, monthly housing costs, home values, and household income pulled straight from official Census data.</p>
                    </div>
                    <div className="card scale border p-6 cursor-default">
                        <BarChart3 className="h-6 w-6 icon " />
                        <h3 className="mt-4">Know What You Can Afford</h3>
                        <p className="mt-2 text-sm">See what share of local income goes to rent, so you can tell whether a city is cheap or just low-paying.</p>
                    </div>

                </div>
            </div>
        </div>

    );
}

export default Stats;