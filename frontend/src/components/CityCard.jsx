import { useNavigate } from 'react-router-dom';
import { MoveRight, Heart, Info } from 'lucide-react';
import { formatRPP, formatDollar, formatPercent } from '../utils/formatters';

function CityCard({ results, isFavorite, onToggleFavorite, favoriteDisabled, favoriteTitle }) {
    const navigate = useNavigate();

    const housing = results.housing;

    // does this city have ANY Census numbers?
    const hasCensusData =
        housing.medianRent != null ||
        housing.medianIncome != null ||
        housing.monthlyHousingCosts != null ||
        housing.medianHomeValue != null ||
        housing.rentPercentIncome != null;
    return (
        <div>
            <div className="lg:mt-8 mt-4 flex items-center justify-center gap-4">
                <h2>
                    {results.location.city}, {results.location.state}
                </h2>
                <button type="button" onClick={onToggleFavorite} disabled={favoriteDisabled}
                    aria-pressed={isFavorite}
                    aria-label={`${isFavorite ? 'Remove' : 'Add'} ${results.location.city} ${isFavorite ? 'from' : 'to'} favorites`}
                    title={favoriteTitle}
                    className="rounded-full p-3 text-danger transition duration-200 hover:bg-danger/10 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                    <Heart className="h-6 w-6" fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
            </div>

            <div className="grid grid-cols-1 lg:p-4 p-1 rounded-xlskip bg-white animate-fade-up">

                {/* Census */}
                {hasCensusData && (
                    <>
                        <div className="rounded-xl bg-white lg:px-6 lg:py-4 py-2">
                            <h3 className="lg:px-0 px-2">Housing & Income</h3>
                            <p className="lg:px-0 px-2 mb-1">Census ACS 2020-2024 data</p>

                            <div className="lg:m-2 lg:p-2 p-2 grid md:grid-cols-3 grid-rows lg:gap-4 gap-2">
                                <div className="card border lg:p-3 p-2">
                                    <p className="text-sm!">Median Rent</p>
                                    { results.housing.medianRent && (
                                        <h3>{formatDollar(results.housing.medianRent)}</h3>
                                    )}
                                    { !results.housing.medianRent && (
                                        <p className="text-xs! ">Rent data not available for this location.</p>
                                    )}

                                </div>
                                <div className="card border lg:p-3 p-2">
                                    <p className="text-sm!">Median Household Income</p>
                                    <h3>{formatDollar(results.housing.medianIncome)}</h3>
                                </div>
                                <div className="card border lg:p-3 p-2">
                                    <p className="text-sm! ">Monthly Housing Costs</p>
                                    <h3>{formatDollar(results.housing.monthlyHousingCosts)}</h3>
                                </div>
                                <div className="card border lg:p-3 p-2">
                                    <p className="text-sm! ">Median Home Value</p>
                                    <h3>{formatDollar(results.housing.medianHomeValue)}</h3>
                                </div>
                                <div className="card border lg:p-3 p-2">
                                    <p className="text-sm! ">Rent as % of Income</p>
                                    { results.housing.medianRent && (
                                        <h3 className={formatPercent(results.housing.rentPercentIncome).color}>
                                            {formatPercent(results.housing.rentPercentIncome).percent}
                                        </h3>
                                    )}
                                    { !results.housing.medianRent && (
                                        <p className="text-xs! ">Rent data not available for this location.</p>

                                    )}


                                </div>
                                <div className="card border lg:p-3 p-2">
                                    <p className="text-sm!">Metro Housing Price Level</p>
                                    <h3 className={formatRPP(results.priceParities.housing).color} >{formatRPP(results.priceParities.housing).percent}</h3>
                                    <p className="lg:text-xs text-[10px]">{formatRPP(results.priceParities.housing).direction}</p>
                                </div>
                            </div>
                        </div>

                    </>
                )}

                {!hasCensusData && (
                    <div className="lg:m-2 m-2 flex items-start justify-center gap-4 rounded-xl ">
                        <Info className="h-4 w-4 mt-0.5 text-primary" aria-hidden="true" />
                        <div>
                            <p className="text-sm! font-medium ">
                                The Census doesn't publish detailed figures for {results.location.city}.
                            </p>
                            <p className="mt-1 text-xs!">
                                This is common for smaller places. View the full details to see its living-cost budget, price levels, and nearby cities.
                            </p>
                        </div>
                    </div>
                )}

            </div>

         <div className="flex md:justify-end text-center p-4 pt-0">
            <button
                onClick={() => navigate(`/city/${results.location.placeId}`)}
                type="button"
                className="group flex text-center justify-center w-full md:w-auto items-center gap-2 border rounded-xl text-text-primary px-4 py-2 text-sm cursor-pointer transition duration-300 ease-in-out hover:border-primary hover:text-primary">
            View details
                <MoveRight className="w-4 h-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
            </button>
        </div>
        </div>
    );
}

export default CityCard;
