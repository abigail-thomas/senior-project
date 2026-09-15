import os
import requests
from django.shortcuts import render
from django.http import JsonResponse
from .models import City, CensusCost
# Create your views here.
from dotenv import load_dotenv

load_dotenv()

# cost of living endpoint
def cost_of_living(request):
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
        return JsonResponse({
            "error": "Not enough data available for this location."
        }, status=404)

    median_rent = census.median_rent
    median_income = census.median_income
    housing_costs = census.housing_costs
    median_home_value = census.median_home_value
    rent_as_percent_income = census.rent_as_percent_income


    # BEA API - this gets us METRO AREAS
    bea_data = None

    if metro and metro.metro_ID:

        API_KEY = os.environ["BEA_API_KEY"]

        BEA_URL = "https://apps.bea.gov/api/data/"

        # if we wanted to only get metro cities
        # cities = City.objects.filter(is_metro == 1)

        bea_params = {
            "UserID": API_KEY,
            "method": "GetData",
            "datasetname": "Regional",
            "TableName": "MARPP",
            "LineCode": "ALL",
            "GeoFips": metro.metro_ID,
            "Year": "2024",
            "ResultFormat": "JSON",

        }
        '''
        the most updated data is from 2024, we can get 2025 hopefully before presenting
        2024 → available now
        2025 → expected December 10, 2026
        2026 → not available yet
        '''

        bea_response = requests.get(BEA_URL, params=bea_params)
        bea_response.raise_for_status()

        bea_data = bea_response.json()

    return JsonResponse({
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
            "bea": bea_data,
            "census": {
                "median_rent": median_rent,
                "median_income": median_income,
                "housing_costs": housing_costs,
                "median_home_value": median_home_value,
                "rent_as_percent_income": rent_as_percent_income,
            },
    })

# cities endpoint
# return the Census places
def cities(request):
    # filter out records where place_ID is null
    queries = City.objects.filter(place_ID__isnull=False).order_by("name").values(
        "id",
        "name",
        "state",
        "place_ID",
    )
    return JsonResponse(list(queries), safe=False)

