import os
import requests
from django.shortcuts import render
from django.http import JsonResponse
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
    breakdown = None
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






# use this so it can register when someone is signed-in
@api_view(["GET"])
@authentication_classes([TokenAuthentication])
@permission_classes([AllowAny])
def metro_scores(request):



    if request.user.is_authenticated:
        user_profile = UserProfile.objects.filter(user=request.user).first()
        if user_profile is None or not user_profile.salary:
            return Response({"error: profile needs salary"})

    household = scoring.household_code(user_profile.adults, user_profile.children)
    salary = float(user_profile.salary)

    # stored budget for this household size, for cities inside the metro area for heat mapzzzz
    rows = PlaceHeatMaps.objects.filter(
        household=household,
        census_year=scoring.CENSUS_YEAR,
        epi_year=scoring.EPI_YEAR,
        place__metro_area__isnull=False,
    ).values("adjusted_budget", "place__metro_area__metro_ID")

    # group each city's core by the metro it belongs to
    # so {geoid: , city score, city score, ...}
    scores_by_metro = {}
    for row in rows:
        geoid = row["place__metro_area__metro_ID"]
        # (users salary / the recommended annual budget) x 50
        score = min(round(salary / row["adjusted_budget"] * 50), 100)

        if geoid not in scores_by_metro:
            scores_by_metro[geoid] = []

        scores_by_metro[geoid].append(score)

    # summarize each metro
    metros = {}
    for geoid, scores in scores_by_metro.items():
        metros[geoid] = {
            "avg": round(sum(scores) / len(scores)),
            "min": min(scores),
            "max": max(scores),
            "count": len(scores),
        }

    return Response({
        "household": household,
        "metros": metros,
    })