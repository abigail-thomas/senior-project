import HeatMap from "../components/HeatMap.jsx"
import {BuildingComplexPlus, MapPinned, MoveLeft, MoveRight} from "lucide-react";
import {useState} from "react";

function Browse() {

    const [metroId, setMetroId] = useState(null);

    return (

        <div className="mx-auto grid max-w-7xl px-6 py-12 grid lg:grid-cols-3 grid-cols-1 gap-4">
            <div className="lg:col-span-2 col-span-1 rounded-xl border border-border bg-white p-6">
                <span className="flex items-baseline gap-2">
                <MapPinned className="translate-y-1 text-text-primary" />
                <h3 className="mb-1">Find Your Next City</h3>
            </span>
                {/* if zoomed in at city*/}
                {metroId &&
                    <button
                        onClick={() => setMetroId(null)}
                        type="button"
                        className="group flex items-center gap-2 border rounded-xl text-text-primary px-4 py-2 text-sm hover:cursor-pointer">
                        All metros
                        <MoveRight className="w-4 h-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                    </button>
                }
                <p className="mt-1 text-xs mb-5">
                    Search any city in the U.S. with a personalized affordability score ranking.
                </p>
                {/* the whole U.S. by metro, or one metro's cities after clicking in */}
                {metroId ? (
                    <HeatMap key={metroId} level="city" metroId={metroId} height="500px" />
                ) : (
                    <HeatMap key="metro" level="metro" onMetroClick={setMetroId} height="500px" />
                )}
            </div>

            <div className="col-span-1 rounded-xl border border-border bg-white p-6">
                <span className="flex items-baseline gap-2">
                <BuildingComplexPlus  className="translate-y-1 text-text-primary" />
                <h3 className="mb-1">Cities for You</h3>
                </span>
                    <p className=" text-xs ">
                        Here are our picks for you, based on your preferences, salary, and spending habits.
                    </p>
            </div>
        </div>
    )

};

export default Browse;