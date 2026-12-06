
function organizeCostData(data) {
    return {
        location: {
            city: data.place.name,
            state: data.place.state,
            metro: data.metro.name,
            placeId: data.place.place_ID,
            metroId: data.metro.metro_ID,
            population: data.census.population,
            averageRating: data.place.average_rating ?? null,
        },

        housing: {
            medianRent: data.census.median_rent,
            medianIncome: data.census.median_income,
            monthlyHousingCosts: data.census.housing_costs,
            medianHomeValue: data.census.median_home_value,
            rentPercentIncome: data.census.rent_as_percent_income,
        },

        priceParities: {
            goods: data.bea?.goods ?? null,
            allItems: data.bea?.all_items ?? null,
            otherServices: data.bea?.other_services ?? null,
            utilities: data.bea?.utilities ?? null,
            housing: data.bea?.housing ?? null,
            year: 2024,
            // Here is the year data if we need it in the future.
            // year: data.bea.BEAAPI.Results.Data[0]?.TimePeriod ?? null
        },
        personalScore: data.personal_score,
        personalCoverage: data.personal_coverage,
        breakdown: data.breakdown,
        personalSalary: data.personal_salary,
        hometown: data.hometown,
        spending: data.spending ?? null,
    };
}

export default organizeCostData;
