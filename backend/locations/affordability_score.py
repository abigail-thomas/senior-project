'''
basically, this is going to give each city a score,
based on different data sources (Census and EPI)

EPI publishes an annual budget to "modest but adequate standard of living",
PER COUNTY

So, every city in a county will have that same budget.

For example:
    Winter Park, FL and Eatonville, FL are both in Orange County,
    they they show identical budgets according to the EPI

    However, Winter Park's is a much wealthier city
    with a median income of $105,724,
    and median home value of $731,400

    Eatonville has a median income of $32,768
    and median home value of $204,2400

So, as you can see, we cannot just compare by EPI data.
We have the cities properly mapped to the counties they are in
so all we have to do is calculate an appropriate score,
based on both the EPI and Census data.

One thing to consider though,
EPI data is dependent on household size, which is personalized by users
We can do a default of 1 adult, 0 children (which is what Census data works off of)
and load it into the system that way.

Or, do a live calculation per city lookup, based on user's household type

I'm leaning towards the second, because that is much more personalized for a signed-in user.

One other thing, EPI provides housing data, and it is calculated into the annual total
So, we need to remove the housing amount form the total, and replace it with then Census housing amount
for a more accurate budget

There will be 2 different "scores" or numbers we are calculating here

    1. A 0-100 score, using a city's median household income and default household type
    This is not individualized per user
    The idea here is a broad score per city,
    like if I look up Orlando, FL, I see an amber 65 score next to it
    versus if I look up Lakeland, FL and see a green 80 next to it
    (these are arbitrary scores)
    I think the best way to approach this score is to just make it
    50x the 2. coverage ratio I describe below

     2. A personalized coverage ratio, using a signed-in users salary/income and household type
     They could see how far their income will cover in a city
     This can be a ratio where 1.0 is matching the EPI budget
     below means you do not meet the "modest yet adequate" budget
     1.4 is living comfortably
     2.0 is lots of comfort, very well off, highest ratio, this would be a score of 100

I think this is decent start for the dashboard page
Showing a score and a breakdown of where those figures came from
We should just be transparent that some is city data, and some is county level data


'''




from locations.models import CensusCost, CountyCost

 # census data comes out in decemeber so hoepfully we can add 2025 in
CENSUS_YEAR = 2024
EPI_YEAR = 2026 # PUBLISHED 2026, but the data is 2025

# default household size
default_household = "1p0c"

def household_code(adults, children):
    # we need to code 1a02c for example
    if adults not in (1, 2):
        return default_household
    if children not in (0,1,2,3,4):
        return default_household

    return f"{adults}p{children}c"

# get epi budget for this place's county and household type
def get_epi_budget(place, household=default_household):
    if not place.county_fips:
        return None

    return CountyCost.objects.filter(
        county_fips=place.county_fips,
        family_type=household,
        year=EPI_YEAR,
    ).first()


# swap out the epi income for the census income so its more accurate at a city level
# also fix the rent to scale with household growth
def adjusted_budget(place, household=default_household):

    budget = get_epi_budget(place, household)

    if budget is None:
        return None

    if budget.total is None or budget.housing is None:
        return None

    # single adult, no kids
    base = get_epi_budget(place, default_household)
    if base is None or not base.housing:
        return None
    # base.hosuing is 1p0c

    # how much the EPI grows for this household
    scale = budget.housing / base.housing



    census = CensusCost.objects.filter(
        place=place,
        year=CENSUS_YEAR
    ).first()

    if census is not None:
        if census.median_rent is not None:
            # epi figures are annual so change census data to annual
            annual_rent = census.median_rent * 12 * scale
        elif census.housing_costs is not None:
            # if the place does not have enough rent info, fallback to housing costs
            annual_rent = census.housing_costs * 12 * scale
        else:
            return None
    else:
        return None



    return budget.total - budget.housing + annual_rent


# coverage ratio
def coverage(income, place, household=default_household):

    if income is None or income <= 0:
        return None

    budget = adjusted_budget(place, household)

    if budget is None or budget <= 0:
        return None

    return float(income) / float(budget)



# personalized w user preferences household type
def personal_coverage(user_profile, place):

    if user_profile is None:
        return None

    household = household_code(user_profile.adults, user_profile.children)

    return coverage(user_profile.salary, place, household)


# the 0-100 score, based on user's personal salary
def personal_score(user_profile, place):

    ratio = personal_coverage(user_profile, place)
    if ratio is None:
        return None

    result = ratio * 50
    print("ratio: ", ratio)
    print("result score: ", result)

    # nothing above 100
    if result > 100:
        result = 100

    return round(result, 0)

def breakdown(place, household=default_household):

    budget = get_epi_budget(place, household)
    census = CensusCost.objects.filter(place=place, year=CENSUS_YEAR).first()


    if budget is None or census is None:
        return None

    # single adult, no kids
    base = get_epi_budget(place, default_household)
    if base is None or not base.housing:
        return None
        # base.housing is 1p0c

    # how much the EPI grows for this household
    scale = budget.housing / base.housing


    if census.median_rent is not None:
        annual_rent = census.median_rent * 12 * scale
    elif census.housing_costs is not None:
        annual_rent = census.housing_costs * 12 * scale
    else:
        annual_rent = None

    return {
        "household": household,
        "city": {
            "name": place.name,
            "median_rent_yearly": annual_rent,
            "median_income": float(census.median_income) if census.median_income else None,
            "source": "Census ACS 5-year 2020-2024",
        },
        "county": {
            "name": budget.county_name,
            "food": budget.food,
            "transportation": budget.transportation,
            "healthcare": budget.healthcare,
            "childcare": budget.childcare,
            "other_necessities": budget.other_necessities,
            "taxes": budget.taxes,
            "epi_housing_replaced": budget.housing,
            "source": "EPI Family Budget Calculator 2026",
        },
        "adjusted_total": adjusted_budget(place, household),
    }

