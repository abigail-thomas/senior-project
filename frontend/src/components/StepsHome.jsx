import { Search, Gauge, ArrowLeftRight } from "lucide-react";

function StepsHome() {
    return (
        <div className="bg-bg  lg:py-20 py-10">
            <div className="px-4 mx-auto max-w-7xl">
                <h2>Simple Steps</h2>
                <p className="mt-2 ">From searching to saving in three steps.</p>

                <div className="mt-8 grid lg:gap-6 gap-2 md:grid-cols-3">
                    <div className="card border p-6">
                        <span className="flex items-center gap-2">
                            <Search className="h-6 w-6 icon mb-1 " />
                             <p className="uppercase-label">Step 1</p>
                        </span>
                        <h3 className="mt-4">Search Any City</h3>
                        <p className="mt-2 text-sm">Big cities, small towns, and the communities in between.</p>
                    </div>
                    <div className="card border p-6">
                        <span className="flex items-center gap-2">
                            <Gauge className="h-6 w-6 icon mb-1 " />
                             <p className="uppercase-label">Step 2</p>
                        </span>

                        <h3 className="mt-4">Get Your Score</h3>
                        <p className="mt-2 text-sm">An individualized score based on your salary and household size, with a full cost breakdown.</p>
                    </div>
                    <div className="card border p-6">
                        <span className="flex items-center gap-2">
                            <ArrowLeftRight className="h-6 w-6 icon mb-1 " />
                             <p className="uppercase-label">Step 3</p>
                        </span>
                        <h3 className="mt-4">Compare & Budget</h3>
                        <p className="mt-2 text-sm">See it next to your hometown, explore nearby cities on the map, and start a budget.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default StepsHome;