import {Dot} from "lucide-react";


function ScoreHome() {
    return (
        <div className="bg-white border-t border-border py-20">
            <div className="px-4 mx-auto max-w-7xl grid gap-10 md:grid-cols-2 items-center">

                {/* left: the legend*/}
                <div>
                    <h2>What Your Score Means</h2>
                    <p className="mt-2">
                        Your score compares your income to a modest but adequate budget
                        for your household in each city.
                    </p>

                    <div className="mt-6 ">
                        <div className="flex gap-3 pb-3">
                            <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-success " />
                            <p className="text-sm"><span className="font-semibold text-text-primary">
                                70–100 · Comfortable.</span> Room to save and spend.</p>
                        </div>
                        <div className="flex pb-3 gap-3">
                            <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-warning" />
                            <p className="text-sm"><span className="font-semibold text-text-primary">50–69 ·
                                Covers the basics.</span> A little left over.</p>
                        </div>
                        <div className="flex pb-3 gap-3">
                            <span className="mt-1.5 h-2.5 w-2.5 rounded-full bg-danger " />
                            <p className="text-sm"><span className="font-semibold text-text-primary">Under 50 · Below budget.</span> Your income falls short.</p>
                        </div>
                    </div>
                </div>

                {/* right: the score scale -- JUST and example not real data being pulled or anything  */}
                <div className="rounded-xl border border-border bg-bg p-8">

                    <div className="relative h-10">
                        <div className="absolute -translate-x-1/2 text-center" style={{ left: "76%" }}>
                            <p className="text-xs font-semibold text-text-primary whitespace-nowrap">Lakeland · 76</p>
                            <p className="text-xs text-text-secondary ">▼</p>
                        </div>
                    </div>

                    {/* the bar: widths match the score ranges (50 + 20 + 30 = 100) */}
                    <div className="flex h-2.5 rounded-full overflow-hidden">
                        <div className="bg-danger" style={{ width: "50%" }} />
                        <div className="bg-warning" style={{ width: "20%" }} />
                        <div className="bg-success" style={{ width: "30%" }} />
                    </div>

                    {/* score numbers under the bar */}
                    <div className="relative h-5 mt-2 text-xs text-text-secondary">
                        <span className="absolute left-0">0</span>
                        <span className="absolute -translate-x-1/2" style={{ left: "50%" }}>50</span>
                        <span className="absolute -translate-x-1/2" style={{ left: "70%" }}>70</span>
                        <span className="absolute right-0">100</span>
                    </div>

                    {/* what each point means in income terms */}
                    <div className="relative h-5 text-xs font-medium text-text-primary">
                        <span className="absolute -translate-x-1/2" style={{ left: "50%" }}>1.0×</span>
                        <span className="absolute -translate-x-1/2" style={{ left: "70%" }}>1.4×</span>
                        <span className="absolute right-0">2.0×+</span>
                    </div>

                    <p className="mt-6 text-xs ">
                        × = how many times your income covers the city's budget.

                    </p>
                </div>

            </div>
        </div>
    );
}

export default ScoreHome;