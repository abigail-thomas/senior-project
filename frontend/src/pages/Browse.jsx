import HeatMap from "../components/HeatMap.jsx"
import TopCitiesNational from "../components/TopCitiesNational.jsx";
import {BuildingComplexPlus, MapPinned, MoveLeft, MoveRight} from "lucide-react";
import {useState} from "react";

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

        <div className="mx-auto grid max-w-7xl px-6 py-12">
            <div className="pb-10">
                <h2 className="">Browse Personalized Choices</h2>
            </div>

            <div className="grid lg:grid-cols-3 grid-cols-1 gap-4">
                <div className="lg:col-span-2 col-span-1 rounded-xl border border-border bg-white p-6">
                <span className="flex items-baseline gap-2">
                <MapPinned className="translate-y-1 text-text-primary" />
                <h3 className="mb-1">Find Your Next City</h3>
                </span>
                    {metroId ? (
                        // metro view
                        <div className="flex items-center gap-2 text-xs mb-5">
                            <button
                                type="button"
                                onClick={closeMetro}
                                className="group inline-flex  cursor-pointer items-center gap-1 font-medium text-primary"
                            >
                                <MoveLeft className="w-4 h-4 text-primary transition-transform duration-300 ease-in-out group-hover:-translate-x-1" />
                                All metros

                            </button>
                            <span className="text-text-secondary ">/ {metroName}</span>

                        </div>
                    ) : (
                        // US view
                        <p className="text-xs mb-5">
                            Search any city in the U.S. with a personalized affordability score ranking.
                        </p>
                    )}
                    {/* the whole US by metro, or one metro cities after clicking in */}
                    {metroId ? (
                        <HeatMap key={metroId} level="city" metroId={metroId} height="450px" showMetroName={false} />
                    ) : (
                        <HeatMap key="metro" level="metro" onMetroClick={openMetro} height="450px" />
                    )}
                </div>

                <div className="col-span-1 ">
                    <TopCitiesNational  metroId={metroId}/>
                </div>
            </div>
        </div>
    )

};

export default Browse;