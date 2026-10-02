import {TrendingUp, TrendingUpDown, TrendingDown, Scale, BuildingComplex} from "lucide-react";


function ScoreLegend() {
    return (
        <div className="mx-auto max-w-3xl pt-2 ">
            <span className="flex  gap-2 items-baseline">
                <Scale className="text-text-primary translate-y-1"/>
                <h3 className="mb-3 ">
                What your score means
            </h3>
            </span>


            <div className="grid gap-3">

                    <div  className="flex items-center gap-3">
                        <span
                            className={`inline-flex items-center gap-2 rounded-lg px-3 py-1 text-sm font-medium bg-danger/15 text-danger`}
                        >
                            <TrendingDown className="h-4 w-4" />
                            <span className="w-12  whitespace-nowrap">0 - 50</span>
                        </span>

                        <span className="text-sm text-text-secondary">
                            Your income falls short of a modest budget here
                        </span>
                    </div>

                <div  className="flex items-center gap-3">
                        <span
                            className={`inline-flex  items-center gap-2 rounded-lg px-3 py-1 text-sm font-medium bg-warning/15 text-warning`}
                        >
                            <TrendingUpDown className="h-4 w-4" />
                            <span className=" w-12 whitespace-nowrap">51 - 75</span>
                        </span>

                    <span className="text-sm text-text-secondary">
                            Covers the basics with a little room
                        </span>
                </div>

                <div  className="flex items-center gap-3">
                        <span
                            className={`inline-flex  items-center gap-2 rounded-lg px-3 py-1 text-sm font-medium bg-success/15 text-success`}
                        >
                            <TrendingUp className="h-4 w-4" />
                            <span className="w-12  whitespace-nowrap">76 - 100</span>
                        </span>

                    <span className="text-sm text-text-secondary">
                            Comfortable margin above the basics
                    </span>
                </div>


            </div>

            <p className="mt-4 text-xs text-text-secondary">
                A score of 50 means your income exactly covers a modest budget.
                That budget comes from the Economic Policy Institute and covers
                housing, food, transportation, healthcare, and taxes. It does
                not include restaurant meals, vacations, or savings.
            </p>
        </div>
    );
}

export default ScoreLegend;
