'''
Here we are mapping the relationship between
Census places and BEA metro areas
A metro area
(metro_ID: 36740
Metro: Orlando-Kissimmee-Sanford
State: FL)
can be mapped to multiple Census places like:
(place_ID: 1263650
Place: Sanford
State: FL)

and searching for Sanford can map us to the Orlando metro area

GeoPandas
uses geographic boundaries to determine
which metro areas contain each place
by comparing the geographic shapes of the two datasets
"Is the geographic shape of Sanford within
the geographic boundary of Orlando metro area?"


We aren't going to use this to map the places to metros for basic data RN,
bc it has some gaps:
1. if a city spans multiple metro boundaries, it returns null
2. if a city is rural and is in no metro boundary
3. If a city is expensive but low population, it is grouped with smaller, rural areas, skewing the data

We can use these boundaries for a map thing later though I think !!!


import os
import django
import geopandas as gpd

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from locations.models import City

# load the geographic boundaries for Census Places
# ONLY FL RN
places = gpd.read_file(
    "locations/data/geo_boundaries/places/FL/tl_2024_12_place.shp"
)

# load the geographic boundaries for CBSA/Metro Areas
metros = gpd.read_file(
    "locations/data/geo_boundaries/cbsa/tl_2024_us_cbsa.shp"
)

# only use metropolitan statistical areas
# cbsa shapefile has col LSAD that identifies the type of area
## M1 is metro area
metros = metros[metros["LSAD"] == "M1"]

# spatial join, gives us place_ID -> metro_ID
place_metros = gpd.sjoin(
    places,
    metros,
    how="left",
    predicate="within" # take each place from the left dataset and find the metro area shape that contains that place
)

# update the DB, connect each place to its metro area

for _, row in place_metros.iterrows():
    place = City.objects.get(
            place_ID=str(row["GEOID_left"])
        )

    metro = City.objects.filter(
        metro_ID=str(row["GEOID_right"])
    ).first() # get the first object from this group of results

    if metro:
        place.metro_area = metro
        place.save()

'''