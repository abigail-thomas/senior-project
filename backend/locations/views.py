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

    data = response.json()
    return JsonResponse(data)

# cities endpoint
def cities(request):
    queries = City.objects.order_by("name").values("id", "name", "state", "city_ID")
    return JsonResponse(list(queries), safe=False)

