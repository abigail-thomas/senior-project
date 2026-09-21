import os
import django
import requests
from django.db import transaction

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from dotenv import load_dotenv
load_dotenv()

from locations.models import City, CensusCost

CENSUS_API_KEY = os.environ["CENSUS_API_KEY"]
CENSUS_URL = "https://api.census.gov/data/2024/acs/acs5"
YEAR = 2024

VARIABLES = "NAME,B25064_001E,B19013_001E,B25105_001E,B25077_001E,B25071_001E,B01003_001E"
# FIPS (Federal Information Processing Standards) codes are federal numbering system
# State FIPS are 2 digit
# Example: FL is 12, Orlando is 53000. Orlando, FL = 1253000
STATE_FIPS = ["01", "02", "04", "05", "06", "08", "09", "10", "11", "12", "13", "15",
              "16", "17", "18", "19", "20", "21", "22", "23", "24", "25", "26", "27",
              "28", "29", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39",
              "40", "41", "42", "44", "45", "46", "47", "48", "49", "50", "51", "53",
              "54", "55", "56"]
def clean(value):
    # the API gives us strings, so turn it into a number
    number = float(value)

    # Census sends -666666666 when a place is too small to measure,
    # so store nothing instead of a fake negative number
    if number < 0:
        return None

    return number

params = {
    "get": VARIABLES,
    "for": "place:*",
    "key": CENSUS_API_KEY,
}


# counters for debugging
saved = 0
skipped = 0

for state in STATE_FIPS:

    params["in"] = f"state:{state}"

    response = requests.get(CENSUS_URL, params=params)
    rows = response.json()

    # rows[0] is the column names, so the actual data starts at rows[1]
    places = rows[1:]

    print(f"state {state}: {len(places)} places")

    with transaction.atomic():
        for row in places:
            # example: ["Alachua city, Florida", "1284", "83464", "1100", "299200", "28.2", "12", "00375"]
            # position 7 and 8 are the state id and place id
            place_id = row[7] + row[8]

            city = City.objects.filter(place_ID=place_id).first()

            if city == None:
                skipped += 1
                continue

            CensusCost.objects.update_or_create(
                place=city,
                year=YEAR,
                defaults={
                    "median_rent": clean(row[1]),
                    "median_income": clean(row[2]),
                    "housing_costs": clean(row[3]),
                    "median_home_value": clean(row[4]),
                    "rent_as_percent_income": clean(row[5]),
                    "population": clean(row[6]),
                },
            )

            saved += 1


print(f"{saved} saved")
print(f"{skipped} in the API but not in our database")