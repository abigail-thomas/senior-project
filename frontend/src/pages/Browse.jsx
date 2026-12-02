import HeatMap from "../components/HeatMap.jsx"
import TopCitiesNational from "../components/TopCitiesNational.jsx";
import {BuildingComplexPlus, MapPinned, MoveLeft, MoveRight, UserRound} from "lucide-react";
import {useState} from "react";
import {Link} from "react-router-dom";

function Browse() {

    const [metroId, setMetroId] = useState(null);
    const [metroName, setMetroName] = useState(null);

    // for the small text on metro view
    function openMetro(geoid, name) {
        setMetroId(geoid);
        setMetroName(name);
    }

    // US text
    function closeMetro() {
        setMetroId(null);
        setMetroName(null);
    }



    return (

        <div className="bg-bg px-6 py-12 min-h-screen">
        <div className="mx-auto grid max-w-7xl">
            <header className="flex flex-wrap items-end justify-between gap-5">
                <div>
                    <p className="uppercase-label">
                        Browse
                    </p>
                    <h1 className="mt-2">Find Your Next City</h1>
                    <p className="mt-2 ">
                        See where your salary goes furthest, metro by metro.
                    </p>
                </div>

            </header>
            <div className="pb-10">
            </div>

            <div className="grid lg:grid-cols-3 grid-cols-1 gap-4">
                <div className="lg:col-span-2 col-span-1 rounded-xl border border-border bg-white p-4 sm:p-6">
                <span className="flex items-baseline gap-2">
                <MapPinned className="h-6 w-6 translate-y-1 text-text-primary" />
                <h3 className="mb-1">Your Affordability Map</h3>
                </span>
                    {metroId ? (
                        // metro view
                        <div className="flex items-center gap-2 text-xs mb-5">
                            <button
                                type="button"
                                onClick={closeMetro}
                                className="group inline-flex  cursor-pointer items-center gap-1 font-medium text-primary transition duration-300 ease-in-out hover:text-secondary"
                            >
                                <MoveLeft className="w-4 h-4 text-primary transition-transform duration-300 ease-in-out group-hover:-translate-x-1" />
                                All metros

                            </button>
                            <span className="text-text-secondary ">/ {metroName}</span>

                        </div>
                    ) : (
                        // US view
                        <p className="text-xs mb-5">
                            Click a U.S. metro area to see how its cities score for your personalized preferences.
                        </p>
                    )}
                    {/* the whole US by metro, or one metro cities after clicking in */}
                    {metroId ? (
                        <HeatMap key={metroId} level="city" metroId={metroId} height="500px" showMetroName={false} />
                    ) : (
                        <HeatMap key="metro" level="metro" onMetroClick={openMetro} height="500px" />
                    )}
                </div>

                <TopCitiesNational  metroId={metroId}/>
            </div>
        </div>
        </div>
    )

};

export default Browse;