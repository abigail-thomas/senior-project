import os
import django
import requests

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from dotenv import load_dotenv
load_dotenv()

from locations.models import City, CensusCost

CENSUS_API_KEY = os.environ["CENSUS_API_KEY"]
CENSUS_URL = "https://api.census.gov/data/2024/acs/acs5"
YEAR = 2024

VARIABLES = "NAME,B25064_001E,B19013_001E,B25105_001E,B25077_001E,B25071_001E"

params = {
    "get": VARIABLES,
    "for": "place:*",
    "in": "state:12", # just FL for rn (12)
    "key": CENSUS_API_KEY,
}

response = requests.get(CENSUS_URL, params=params)
rows = response.json()

# rows[0] is the column names, so the actual data starts at rows[1]
places = rows[1:]

print(f"{len(places)} places from the API")

def clean(value):
    # the API gives us strings, so turn it into a number
    number = float(value)

    # Census sends -666666666 when a place is too small to measure,
    # so store nothing instead of a fake negative number
    if number < 0:
        return None

    return number


# counters for debugging
saved = 0
skipped = 0

for row in places:
    # example of what the api returns: ["Alachua city, Florida", "1284", "83464", "1100", "299200", "28.2", "12", "00375"]
    # we want position 6 and 7 for the state id and place id
    place_id = row[6] + row[7]

     # find the City this data belongs to
    city = City.objects.filter(place_ID=place_id).first()

    # skip if it wasn't imported, keep count for debugging
    if city == None:
        skipped += 1
        continue

    # look for a CensusCost row for this place and year
    # if one exists, update it -- if not, create it
    # this is what makes the script safe to run more than once
    CensusCost.objects.update_or_create(
        place=city,
        year=YEAR,
        defaults={
            "median_rent": clean(row[1]),
            "median_income": clean(row[2]),
            "housing_costs": clean(row[3]),
            "median_home_value": clean(row[4]),
            "rent_as_percent_income": clean(row[5]),
        },
    )

    saved += 1


print(f"{saved} saved")
print(f"{skipped} in the API but not in our database")