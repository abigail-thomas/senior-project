# imports python's OS utilities and django
import os
import django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup() # initialize django for this file

import csv # built-in py tool kit for reading data files arranged in rows and columns
from locations.models import City, CityCost
load_dotenv()
API_KEY os.getenv("BEA_API_KEY")

# city data
city_data_file = open("locations/data/2023_Gaz_cbsa_national.txt", encoding="utf-8")
# reader is an object
reader = csv.DictReader(city_data_file, delimiter="\t" )

for row in reader:
    # "Portland-South Portland, ME Metro Area" -> "Portland-South Portland" + "ME"
    place, state_metro = row["NAME"].split(", ")
    state = state_metro.split(" ")[0] # remove the metro from state

    # call city model
    City.objects.update_or_create(
        city_ID=row["GEOID"].strip(),
        defaults={
            "name": f"{place}, {state}",
            "state": state,
            "is_metro": row["CBSA_TYPE"].strip() == "1",
            "lat": float(row["INTPTLAT"]),
            "long": float(row["INTPTLONG"]),
        },
    )

city_data_file.close()
print(City.objects.count())

# BEA API data
url = "https://apps.bea.gov/api/data/"

# if we wanted to only get metro cities
# cities = City.objects.filter(is_metro == 1)

