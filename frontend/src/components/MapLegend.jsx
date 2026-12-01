
// the color key in the corner of the map
function MapLegend() {
    return (
        <div className="absolute bottom-3 left-3 z-[1000] bg-white p-2 rounded-xl shadow-sm text-xs">
            <p className="font-semibold mb-1">Your affordability</p>

            <div className="grid grid-cols-1 gap-2">

                <div className="flex  gap-1">
                    <span className="w-2.5 h-2.5 mt-0.5 rounded-full bg-success" />
                    <div>
                        <p className=" ">70–100</p>
                        <p className="text-[10px] ">Comfortable Lifestyle</p>
                    </div>
                </div>

                <div className="flex gap-1">
                    <span className="w-2.5 h-2.5 mt-0.5 rounded-full bg-warning" />
                    <div>
                        <p className=" ">50–69</p>
                        <p className="text-[10px] ">Covers the Basics</p>
                    </div>
                </div>

                <div className="flex gap-1">
                    <span className="w-2.5 h-2.5 mt-0.5 rounded-full bg-danger" />
                    <div>
                        <p className="">Under 50</p>
                        <p className="text-[10px] ">Below Budget</p>
                    </div>
                </div>

                {/* i took out no data for now
                <div className="flex gap-1">
                    <span className="w-2.5 h-2.5 mt-0.5 rounded-full bg-other" />
                    <div>
                        <p className="font-medium ">No data</p>
                    </div>
                </div>
                */}


            </div>
        </div>
    );
}

export default MapLegend;
