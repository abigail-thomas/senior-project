import os
import requests
from django.shortcuts import render
from django.http import JsonResponse
from .models import City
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


    # currency = request.GET.get("currency")


    # CENSUS API - this gets us CITIES
    CENSUS_API_KEY = os.environ["CENSUS_API_KEY"]

    # grabbing the 5 year data, change the 'acs5' if you want a different year range
    # 'acs1' = 1 year of data
    # idk exactly what other ranges are available though so check before :)
    census_url = "https://api.census.gov/data/2024/acs/acs5"

    census_params = {
        "get": "NAME,B25064_001E,B19013_001E,B25105_001E,B25077_001E,B25071_001E",
        "for": f"place:{place.place_ID[2:]}",
        "in": f"state:{place.place_ID[:2]}",
        "key": CENSUS_API_KEY,    }
    '''
    the data we are getting from census
    B25064_001E → Median gross rent
    B19013_001E → Median household income
    B25105_001E → Median monthly housing costs
    B25077_001E → Median home value
    B25071_001E → Median gross rent as % of household income
    '''
    census_response = requests.get(census_url, params=census_params)

    print("CENSUS STATUS:", census_response.status_code)
    print("CENSUS URL:", census_response.url)
    print("CENSUS RESPONSE:", census_response.text)

    # if the city doesnt have 5 year data, return 404
    if not census_response.text:
        return JsonResponse({
            "error": "Not enough data available for this location."
        }, status=404)

    census_response.raise_for_status()

    census_data = census_response.json()

    median_rent = int(census_data[1][1])
    median_income = int(census_data[1][2])
    housing_costs = int(census_data[1][3])
    median_home_value = int(census_data[1][4])
    rent_as_percent_income = float(census_data[1][5])

    # BEA API - this gets us METRO AREAS
    bea_data = None

    if metro and metro.metro_ID:

        API_KEY = os.environ["BEA_API_KEY"]

        bea_url = "https://apps.bea.gov/api/data/"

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

        bea_response = requests.get(bea_url, params=bea_params)
        bea_response.raise_for_status()

        bea_data = bea_response.json()

    return JsonResponse({
            "metro": {
                "id": metro.id,
                "name": metro.name,
                "state": metro.state,
                "metro_ID": metro.metro_ID,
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

