import os
import requests
from django.shortcuts import render
from django.http import JsonResponse
from django.db.models import Avg
from .models import City, CensusCost, MetroCost, CountyCost, PlaceHeatMaps
# Create your views here.
from dotenv import load_dotenv

# use this so it can register when someone is signed-in
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny,IsAuthenticated
from rest_framework.authentication import TokenAuthentication
from rest_framework.response import Response


load_dotenv()

from accounts.models import UserProfile
from locations import affordability_score as scoring

# use this so it can register when someone is signed-in
@api_view(["GET"])
@authentication_classes([TokenAuthentication])
@permission_classes([AllowAny])
def cost_of_living(request):
    # cost of living endpoint

    # BEA metro area
    # metro_id = request.GET.get("metro_id")
    # metro = City.objects.get(metro_ID=metro_id)

    # Census city
    place_id = request.GET.get("place_id")
    place = City.objects.get(place_ID=place_id)

    # get the BEA metro area connected to a census place
    metro = place.metro_area


    # census data comes from our database now, loaded by imports/import_census_costs.py
    census = CensusCost.objects.filter(place=place, year=2024).first()

    if census == None:
        return Response({
            "error": "Not enough data available for this location."
        }, status=404)

    median_rent = census.median_rent
    median_income = census.median_income
    housing_costs = census.housing_costs
    median_home_value = census.median_home_value
    rent_as_percent_income = census.rent_as_percent_income


    # bea data imported in our db
    metro_cost = None

    if metro and metro.metro_ID:
        metro_cost = MetroCost.objects.filter(metro_area=metro, year=2024).first()

    # county budget data from EPI
    county_costs = []
    county_name = None

    if place.county_fips:
        # note there are year discrepancies, this was PUBLISHED 2026 but the data is 2025
        # this data is one year off from the census data, BUT census data should be published early december
        # we can easily import that updated data...i hope
        rows = CountyCost.objects.filter(county_fips=place.county_fips, year=2026)

        first = rows.first() # grab the first row since they all have the same county
        county_name = first.county_name if first else None


        for row in rows:
            county_costs.append({
                "family_type": row.family_type,
                "housing": row.housing,
                "food": row.food,
                "transportation": row.transportation,
                "healthcare": row.healthcare,
                "other_necessities": row.other_necessities,
                "childcare": row.childcare,
                "taxes": row.taxes,
                "total": row.total,
                "median_family_income": row.median_family_income,
            })

    # the personal ratio, only if someone is signed in
    personal_ratio = None
    personal_score = None
    personal_salary = None

    # from affordability score:
    # gives details of what went into making the score
    breakdown = scoring.breakdown(place)
    hometown = None

    spending = None # optional to add your spending habits so this is likely to stay at None


    if request.user.is_authenticated:
        user_profile = UserProfile.objects.filter(user=request.user).first()
        personal_ratio = scoring.personal_coverage(user_profile, place)
        personal_score = scoring.personal_score(user_profile, place) # this is just the ratio x 50

        spending = {
            "housing": user_profile.housing_spend,
            "food": user_profile.food_spend,
            "transportation": user_profile.transportation_spend,
            "other_necessities": user_profile.other_spend,
        }

        if user_profile:
            # household for the epi data
            household = scoring.household_code(user_profile.adults, user_profile.children)
            breakdown = scoring.breakdown(place, household)
            personal_salary = user_profile.salary

            if user_profile.current_city:
                home = user_profile.current_city


                home_census = CensusCost.objects.filter(place=home, year=2024).first()
                hometown = {
                    "place_ID": home.place_ID,
                    "name": home.name,
                    "state": home.state,
                    "score": scoring.personal_score(user_profile, home),
                    "breakdown": scoring.breakdown(home, household),
                    "median_income": home_census.median_income if home_census else None,
                    "median_rent": home_census.median_rent if home_census else None,
                }


    print("personal ratio: ", personal_ratio)



    return Response({
             "metro": {
                "id": metro.id if metro else None,
                "name": metro.name if metro else None,
                "state": metro.state if metro else None,
                "metro_ID": metro.metro_ID if metro else None,
            },
             "place": {
                "place_ID": place.place_ID,
                "name": place.name,
                "state": place.state,
                "average_rating": place.reviews.aggregate(average_rating=Avg("rating"))["average_rating"],
            },
            "bea": {
                "all_items": metro_cost.all_items,
                "goods": metro_cost.goods,
                "housing": metro_cost.housing,
                "utilities": metro_cost.utilities,
                "other_services": metro_cost.other_services,
            } if metro_cost else None,
            "census": {
                "median_rent": median_rent,
                "median_income": median_income,
                "housing_costs": housing_costs,
                "median_home_value": median_home_value,
                "rent_as_percent_income": rent_as_percent_income,
                "population": census.population,
            },
            "county": {
                "county_fips": place.county_fips,
                "county_name": county_name,
                "budgets": county_costs,
            },
            "personal_score": personal_score,
            "personal_coverage": personal_ratio,
            "breakdown": breakdown,
            "personal_salary": personal_salary,
            "hometown": hometown,
            "spending": spending,
    })

# cities endpoint
# return the Census places
# in order of population alphabetically
def cities(request):
    # filter out records where place_ID is null
    queries = City.objects.filter(place_ID__isnull=False).order_by("-census_costs__population", "name").values(
        "id",
        "name",
        "state",
        "place_ID",
    )
    return JsonResponse(list(queries), safe=False)

# using this for both the mapping cities to metro score and for the metro avg score functino
def score_cities(places, household, salary):
    # get this user's household budget for every city in the metro
    budget_rows = PlaceHeatMaps.objects.filter(
        place__in=places,
        household=household,
        census_year=scoring.CENSUS_YEAR,
        epi_year=scoring.EPI_YEAR,
    )

    # dictionary to store key value pairs -> city id and budget per city
    budgets = {}
    for budget_row in budget_rows:
        city_id = budget_row.place_id
        budget_amount = budget_row.adjusted_budget
        budgets[city_id] = budget_amount

    populations = {}
    for census_row in CensusCost.objects.filter(
        place__in=places,
        year=scoring.CENSUS_YEAR,
    ).values("place_id", "population"):
        populations[census_row["place_id"]] = census_row["population"]

    # calculate and store the user's score for each city
    cities = []
    city_score = None # for ranking later
    for place in places.values("id", "place_ID", "name","metro_area__metro_ID", "state"):
        budget = budgets.get(place["id"])
        if not budget:
            continue # leave out places w no epi data

        score = min(round(salary / budget * 50), 100)

        cities.append({
            "place_ID": place["place_ID"],
            "name": place["name"],
            "state": place["state"],
            # which metro it's in, for metro averages
            "metro_geoid": place["metro_area__metro_ID"],
            "score": score,
            # the exact ratio (not capped at 100), for ranking cities that tie at 100
            "coverage": round(salary / budget, 3),
            "population": populations.get(place["id"]),
        })

    return cities

'''
map the cities to metros for the drawing the heat maps
'''
@api_view(["GET"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def city_metro_map(request):
    # the city to look up comes from the end of the URL: /api/map/city/?place_id=1278300
    place_id = request.GET.get("place_id")
    metro_id = request.GET.get("metro_id")

    # get the user's personal info
    user_profile = UserProfile.objects.filter(user=request.user).first()
    if user_profile is None:
        return Response({"error":"No account found."}, status=400) # bad request

    # get household size
    household = scoring.household_code(user_profile.adults, user_profile.children)
    # get salary
    salary = float(user_profile.salary)

    city = None
    if metro_id:
        # browsing by metro
        metro = City.objects.filter(metro_ID=metro_id).first()
        if metro is None:
            return Response({"error": "Metro not found"}, status=404)
    else:
        # looking up a city
        city = City.objects.filter(place_ID=place_id).first()
        if city is None:
            return Response({"error": "City not found"}, status=404)
        metro = city.metro_area

    if metro:
        # place_ID__isnull=False makes sure we only get real cities, not metro rows
        places = City.objects.filter(metro_area=metro, place_ID__isnull=False)
    else:
        places = City.objects.filter(id=city.id)

    # score every city in the metro with the shared helper
    cities_score = score_cities(places, household, salary)

    # the looked-up city's score, for ranking
    city_score = None
    for c in cities_score:
        if city and c["place_ID"] == city.place_ID:
            city_score = c["score"]

    # ranking for a top cities in metro component
    rank = None
    if city_score is not None:
        higher = 0
        for c in cities_score:
            if c["score"] > city_score:
                higher += 1
        rank = higher + 1

    sorted_cities = []
    remaining = list(cities_score)

    # loop until remaining is empty
    while remaining:
        best = remaining[0]
        for c in remaining:
            if c["score"] > best["score"]:
                best = c

        sorted_cities.append(best)
        remaining.remove(best)

    top_cities = sorted_cities[:10] # top 10

    state_codes = []
    for c in cities_score:
        state_code = c["place_ID"][:2] # just the first two chars which are the state code
        if state_code not in state_codes:
            # add code if it isnt alr in list
            state_codes.append(state_code)

    return Response({
        "city": {
            "place_ID": city.place_ID,
            "name": city.name,
            "state": city.state,
        } if city else None,
        "metro": {
            "geoid": metro.metro_ID,
            "name": metro.name,
            "is_metro": metro.is_metro,
        } if metro else None,
        "household": household,
        "state_codes": state_codes,
        "cities_score": sorted_cities,
        "rank": rank,
        "ranked_total": len(cities_score),
        "top_cities": top_cities,
    })


'''
getting an average score for a metro/micro area for heat map overview

'''
@api_view(["GET"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def metro_scores(request):
    # get the user's personal info
    user_profile = UserProfile.objects.filter(user=request.user).first()
    if user_profile is None:
        return Response({"error":"No account found."}, status=400) # bad request

    # get household size
    household = scoring.household_code(user_profile.adults, user_profile.children)
    # get salary
    salary = float(user_profile.salary)

    # every city that belongs to a metro or micro area, scored with the function above
    places = City.objects.filter(metro_area__isnull=False, place_ID__isnull=False)
    cities = score_cities(places, household, salary)

    # group the scores by metro
    scores_by_metro = {}
    for c in cities:
        geoid = c["metro_geoid"]
        if geoid not in scores_by_metro:
            scores_by_metro[geoid] = []
        scores_by_metro[geoid].append(c["score"])

    metro_names = {}
    for row in City.objects.filter(metro_ID__in=scores_by_metro.keys()).values("metro_ID", "name", "state"):
        metro_names[row["metro_ID"]] = f"{row['name']}, {row['state']}"


    # summarize each metro
    metros = {}
    for geoid, scores in scores_by_metro.items():
        metros[geoid] = {
            "name": metro_names.get(geoid),
            "avg": round(sum(scores) / len(scores)),
            "min": min(scores),
            "max": max(scores),
            "count": len(scores),
        }


    # the same metros as a list, so we can rank them
    remaining = []
    for geoid, metro in metros.items():
        remaining.append({
            "geoid": geoid,
            "name": metro["name"],
            "avg": metro["avg"],
            "count": metro["count"],
        })

    # rank them best first, same loop as city_metro_map
    ranked_metros = []
    while remaining:
        best = remaining[0]
        for m in remaining:
            if m["avg"] > best["avg"]:
                best = m

        ranked_metros.append(best)
        remaining.remove(best)


    return Response({
        "household": household,
        "metros": metros,
        "ranked_metros": ranked_metros,
    })

'''
the top cities for the user, for the browse page's list
nationally:    /api/map/top-cities/
in one metro:  /api/map/top-cities/?metro_id=36740
'''
@api_view(["GET"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def top_cities(request):
    metro_id = request.GET.get("metro_id")

    # w/o this, the top cities are all just gonna be tiny obscure places
    # so users can filter by population and see any size if they want
    # default will be 10K+ population tho
    min_population = request.GET.get("min_population")
    if min_population:
        min_population = int(min_population)


    # get the user's personal info
    user_profile = UserProfile.objects.filter(user=request.user).first()
    if user_profile is None or not user_profile.salary:
        return Response({"error": "Profile with salary required."}, status=400) # bad request

    # get household size
    household = scoring.household_code(user_profile.adults, user_profile.children)
    # get salary
    salary = float(user_profile.salary)

    # which cities to rank: one metro's, or every city in the country
    metro = None
    if metro_id:
        metro = City.objects.filter(metro_ID=metro_id).first()
        if metro is None:
            return Response({"error": "Metro not found"}, status=404)
        places = City.objects.filter(metro_area=metro, place_ID__isnull=False)
    else:
        # place_ID__isnull=False makes sure we only get real cities, not metro rows
        places = City.objects.filter(place_ID__isnull=False)

    # score them with the shared helper
    cities = score_cities(places, household, salary)
    # apply the size filter, if one was chosen
    # (places with no population data are skipped, since their size is unknown)
    if min_population:
        big_enough = []
        for c in cities:
            if c["population"] and c["population"] >= min_population:
                big_enough.append(c)
        cities = big_enough

    # find the top 10: pick the best one left, take it out, repeat 10 times
    # (only 10 passes, so it stays fast even with every city in the country)
    limit = 10
    remaining = list(cities)
    top = []

    while remaining and len(top) < limit:
        # find the position of the best city left (highest coverage ratio)
        best_index = 0
        for i in range(1, len(remaining)):
            if remaining[i]["coverage"] > remaining[best_index]["coverage"]:
                best_index = i

        # move it from remaining into top
        top.append(remaining[best_index])
        remaining.pop(best_index)

    # each top city's metro name, so the list can show where it is
    # (one query for just these 10 cities' metros)
    metro_ids = []
    for c in top:
        if c["metro_geoid"] and c["metro_geoid"] not in metro_ids:
            metro_ids.append(c["metro_geoid"])

    metro_names = {}
    for row in City.objects.filter(metro_ID__in=metro_ids).values("metro_ID", "name"):
        metro_names[row["metro_ID"]] = row["name"]

    for c in top:
        c["metro_name"] = metro_names.get(c["metro_geoid"])


    return Response({
        "household": household,
        "metro": {
            "geoid": metro.metro_ID,
            "name": metro.name,
        } if metro else None,
        "total": len(cities),   # how many cities were ranked, ex: "top 10 of 94"
        "top_cities": top,
    })