'''
Maps the census places to BEA metro areas using Geocorr

Fixes previous gaps of spatial boundaries (hopefully)

'''

import os
import csv
import django
from django.db import transaction # speeds import up


os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from locations.models import City

MAP = "locations/mapping/geocorr_place_cbsa.csv"

# geocorr uses 2020-vintage CBSA codes. Ex: The Villages MSA (45540) was
# renamed and recoded to Wildwood-The Villages (48680) in later delineations.
CBSA_RECODES = {
    "15680": "30500",   # California-Lexington Park -> Lexington Park, MD
    "17460": "17410",   # Cleveland-Elyria -> Cleveland, OH
    "39100": "28880",   # Poughkeepsie-Newburgh-Middletown -> Kiryas Joel-Poughkeepsie-Newburgh
    "45540": "48680",   # The Villages -> Wildwood-The Villages
}

# best match the city based on population,
# ex: the Villages spans multiple counties, match it to where it has the greatest population
best_match = {}
place_to_cbsa = {}
place_population = {}
# use latin bc theres accents on some cities
with open(MAP, newline="", encoding="latin-1") as mapping_file:
    reader = csv.DictReader(mapping_file)
    next(reader) # theres an extra line in the file to skip (geocorr puts a human-readable header so skip it)

    '''
    the header of file:
    codes we use -> "state","place","placesc","cbsa20","cbsatype20","metdiv20","stab","PlaceName","CBSAName20","MetDivName","pop20","afact"
    skip this ->    "State code","Place code","Place size category","Core-based statistical area code","CBSA type (2020)","Metropolitan division code","State abbr.","Place name","2020 CBSA name","2020 Metro div name","Total population (2020 Census)","placesc-to-metdiv20 allocation factor"

    '''
    for row in reader:
        place_population[place_id] = int(row["pop20"])

        # skip micro areas, they dont have RPP scores
        # if row["cbsatype20"] != "Metro":
        #     continue
        # ^^ i brought back micros bc the heat map will be super empty in the midwest w/o them



        place_id = row["state"] + row["place"] # building the place ID
        cbsa = row["cbsa20"].strip()
        cbsa = CBSA_RECODES.get(cbsa, cbsa)   # swap stale codes for current ones
        allocation = float(row["afact"]) # place size category-to-metro division code allocation factor

        # skip places that aren't in any CBSA
        if cbsa == "99999":
            continue


        place_id = row["state"] + row["place"]
        population = int(row["pop20"])
        cbsa = row["cbsa20"].strip()

        # finding the best match
        # if a place has been placed, check to make sure its really the best match
        if place_id in best_match and best_match[place_id] >= allocation:
            continue

        place_to_cbsa[place_id] = cbsa
        best_match[place_id] = allocation

# load every metro/micro row ONCE: {metro_ID: City}
cbsa_lookup = {c.metro_ID: c for c in City.objects.filter(metro_ID__isnull=False)}

mapped_to_metro = 0
missing_codes = {}  # {cbsa_code: number of places} -- debugging

# pull all the valid cities
with transaction.atomic():

    for place in City.objects.filter(place_ID__isnull=False):

        # if the place_ID is in a metro area
        cbsa = place_to_cbsa.get(place.place_ID)
        metro = cbsa_lookup.get(cbsa) if cbsa else None

        if metro:
            place.metro_area = metro
            mapped_to_metro += 1
        else:
            # not in a CBSA, or a 2020 code that doesn't exist anymore
            place.metro_area = None
            if cbsa:
                missing_codes[cbsa] = missing_codes.get(cbsa, 0) + 1

        place.save()
        population = place_population.get(place.place_ID)
        if population is not None:
            place.population = population
            place.population_year = 2020

        place.save() # saves changes to db

print(f"{mapped_to_metro} places mapped to a metro")
print(f"{sum(missing_codes.values())} places with a 2020 CBSA code we don't have")