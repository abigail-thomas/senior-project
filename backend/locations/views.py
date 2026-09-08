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
    city_id = request.GET.get("city_id")
    city = City.objects.get(city_ID=city_id)
    # currency = request.GET.get("currency")

    API_KEY = os.environ["BEA_API_KEY"]

    # BEA API data
    url = "https://apps.bea.gov/api/data/"

    # if we wanted to only get metro cities
    # cities = City.objects.filter(is_metro == 1)

    params = {
        "UserID": API_KEY,
        "method": "GetData",
        "datasetname": "Regional",
        "TableName": "MARPP",
        "LineCode": "ALL",
        "GeoFips": city.city_ID,
        "Year": "2024",
        "ResultFormat": "JSON",

    }
    '''
    the most updated data is from 2024, we can get 2025 hopefully before presenting
    2024 → available now
    2025 → expected December 10, 2026
    2026 → not available yet
    '''

    response = requests.get(url, params=params)
    response.raise_for_status()

    bea_data = response.json()

    # CENSUS API
    CENSUS_API_KEY = os.environ["CENSUS_API_KEY"]

    census_url = "https://api.census.gov/data/2024/acs/acs1"

    census_params = {
        "get": "NAME,B25064_001E",
        "for": f"metropolitan statistical area/micropolitan statistical area:{city.city_ID}",
        "key": CENSUS_API_KEY,
    }

    census_response = requests.get(census_url, params=census_params)

    print("CENSUS STATUS:", census_response.status_code)
    print("CENSUS URL:", census_response.url)
    print("CENSUS RESPONSE:", census_response.text)

    census_response.raise_for_status()

    census_data = census_response.json()
    median_rent = int(census_data[1][1])

    return JsonResponse({
            "bea": bea_data,
             "census": {
                    "median_rent": median_rent,
                },
    })

# cities endpoint
def cities(request):
    queries = City.objects.order_by("name").values("id", "name", "state", "city_ID")
    return JsonResponse(list(queries), safe=False)

