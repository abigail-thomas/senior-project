'''
Like what we did w mapping the cities to metros,
now we mapping counties to cities
using the FIPS codes

EPI only publishes data for counties

'''


import os
import csv
import django
from django.db import transaction # speeds import up

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from locations.models import City
MAP = "locations/mapping/geocorr_place_county.csv"

# best match for city based on population
best_match = {}
place_to_county = {}

# use latin bc theres accents on some cities
with open(MAP, newline="", encoding="latin-1") as mapping_file:
    reader = csv.DictReader(mapping_file)
    next(reader) # theres an extra line in the file to skip (geocorr puts a human-readable header so skip it)

    for row in reader:

        place_id = row["state"] + row["place"] # building the place ID
        county = row["county"]
        allocation = float(row["afact"]) # place size category-to-county division code allocation factor

        # finding the best match
        if place_id in best_match and best_match[place_id] >= allocation:
            continue

        place_to_county[place_id] = county
        best_match[place_id] = allocation

mapped_to_county = 0
missing_county = 0 # debuggin
# pull all the valid cities
with transaction.atomic():
    for place in City.objects.filter(place_ID__isnull=False):

        # if the place_ID is in a county
        county = place_to_county.get(place.place_ID)
        if county:
            # get the city whose place_ID matches that metro_ID
            place.county_fips = county
            mapped_to_county += 1


        else:
            place.county_fips = None
            missing_county += 1

        place.save() # saves changes to db

print(f"{mapped_to_county} places mapped to a county")
print(f"{missing_county} places with no county")

