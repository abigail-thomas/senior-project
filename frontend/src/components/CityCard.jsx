import { useNavigate } from 'react-router-dom';
import { MoveRight, Heart } from 'lucide-react';
import { formatRPP, formatDollar, formatPercent } from '../utils/formatters';

function CityCard({ results, isFavorite, onToggleFavorite, favoriteDisabled, favoriteTitle }) {
    const navigate = useNavigate();
    return (
        <div>
            <div className="mt-8 flex items-center justify-center gap-4">
                <h2>
                    {results.location.city}, {results.location.state}
                </h2>
                <button type="button" onClick={onToggleFavorite} disabled={favoriteDisabled}
                    aria-pressed={isFavorite}
                    aria-label={`${isFavorite ? 'Remove' : 'Add'} ${results.location.city} ${isFavorite ? 'from' : 'to'} favorites`}
                    title={favoriteTitle}
                    className="rounded-full p-3 text-[#EF4444] transition hover:bg-[#EF4444]/10 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
                    <Heart size={25} fill={isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
            </div>

            <div className="grid grid-cols-1 p-4 rounded bg-white animate-fade-up">

                {/* Census */}
                <div className="rounded bg-white p-6 ">
                    <h2 className="">Housing & Income</h2>
                    <p>Census ACS 2020-2024 data</p>

                    <div className="m-2 p-2 grid md:grid-cols-3 grid-cols-2 gap-6">
                        <div className="card border p-3">
                            <p className="text-sm! ">Median Rent</p>
                            { results.housing.medianRent && (
                                <h3>{formatDollar(results.housing.medianRent)}</h3>
                            )}
                            <p className="text-xs! ">Rent data not available for this location.</p>



                        </div>
                        <div className="card border p-3 ">
                            <p className="text-sm!">Median Household Income</p>
                            <h3>{formatDollar(results.housing.medianIncome)}</h3>
                        </div>
                        <div className="card border p-3 ">
                            <p className="text-sm! ">Monthly Housing Costs</p>
                            <h3>{formatDollar(results.housing.monthlyHousingCosts)}</h3>
                        </div>
                        <div className="card border p-3 ">
                            <p className="text-sm! ">Median Home Value</p>
                            <h3>{formatDollar(results.housing.medianHomeValue)}</h3>
                        </div>
                        <div className="card border p-3 ">
                            <p className="text-sm! ">Rent as % of Income</p>
                            { results.housing.medianRent && (
                                <h3 className={formatPercent(results.housing.rentPercentIncome).color}>
                                    {formatPercent(results.housing.rentPercentIncome).percent}
                                </h3>
                            )}
                            <p className="text-xs! ">Rent data not available for this location.</p>


                        </div>
                        <div className="card border p-3 ">
                            <p className="text-sm!">Metro Housing Price Level</p>
                            <h3 className={formatRPP(results.priceParities.housing).color} >{formatRPP(results.priceParities.housing).percent}</h3>
                            <p className="text-xs!">{formatRPP(results.priceParities.housing).direction}</p>
                        </div>
                    </div>
                </div>

            </div>

         <div className="flex justify-end p-4 pt-0">
            <button
                onClick={() => navigate(`/city/${results.location.placeId}`)}
                type="button"
                className="group flex items-center gap-2 border rounded-xl text-text-primary px-4 py-2 text-sm hover:cursor-pointer">
            View details
                <MoveRight className="w-4 h-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
            </button>
        </div>
        </div>
    );
}

export default CityCard;
