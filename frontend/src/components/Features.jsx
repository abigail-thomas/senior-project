import { BarChart3, BanknoteArrowUp, Building2, MapPinCheck, UserStar } from "lucide-react";

function Features() {
    return (
        <div className="bg-bg border-t border-border py-10">
            <div id="features" className="px-4 mx-auto max-w-6xl lg:py-20 py-10">

                <h2 className="">Features</h2>
                <p className="mt-2">
                    Everything you need to compare the cost of living, in one place.
                </p>


                <div className="mt-8 grid lg:gap-6 gap-2 md:grid-cols-3">
                    <div className="card scale border p-6 cursor-default">
                        <MapPinCheck className="h-6 w-6 icon " />
                        <h3 className="mt-4">Complete U.S. Coverage</h3>
                        <p className="mt-2 text-sm">Over 32,000 places, including the small towns and unincorporated communities most tools leave out.</p>
                    </div>
                    <div className="card scale border p-6 cursor-default">
                        <UserStar className="h-6 w-6 icon " />
                        <h3 className="mt-4">Personalized Data</h3>
                        <p className="mt-2 text-sm">See how your annual salary fits different cities based on your household size, spending habits, and more.</p>
                    </div>
                    <div className="card scale border p-6 cursor-default">
                        <BanknoteArrowUp className="h-6 w-6 icon " />
                        <h3 className="mt-4">Built-in Budgeting</h3>
                        <p className="mt-2 text-sm">See recommended budgets per city, as well as helpful saving & expenses tracking.</p>
                    </div>

                </div>
            </div>
        </div>

    );
}

export default Features;