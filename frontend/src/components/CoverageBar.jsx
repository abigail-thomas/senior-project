
function CoverageBar( {score}) {
    if (score==null) { return null; }

    // where the fill ends, as a percentage of the bar's width
    const percent = Math.min(score, 100);

    // match the score bands: under 50 falls short, 50 to 75 is
    // covering the basics, above that is comfortable
    let fill;

    if (score <= 50) {
        fill = "bg-danger";
    } else if (score <= 75) {
        fill = "bg-warning";
    } else {
        fill = "bg-success";
    }

    return (
        <div className="mx-auto max-w-3xl py-8">

            {/* their ratio, floating above wherever the fill ends */}
            <div className="relative mb-2 h-4 text-xs">
                <span
                    className="absolute -translate-x-1/2 font-medium text-text-primary "
                    style={{ left: `${percent}%` }}
                >
                    {score}
                </span>
            </div>

            <div className="relative h-2.5 overflow-hidden rounded-full border border-border bg-white">
                {/* how far their income actually goes */}
                <div
                    className={`absolute left-0 top-0 h-full ${fill}`}
                    style={{ width: `${percent}%` }}
                />

                {/* the 1.0 baseline, halfway along a 0-2 scale */}
                <div className="absolute left-1/2 top-0 h-full w-px bg-text-secondary" />
            </div>

            {/* the scale underneath */}
            <div className="mt-2 flex justify-between text-xs text-text-secondary">
                <span>0</span>
                <span>50</span>
                <span>100</span>
            </div>
        </div>
    );
}

export default CoverageBar;
