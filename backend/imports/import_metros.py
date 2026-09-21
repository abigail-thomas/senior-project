# imports python's OS utilities and django
import os
import json
import django
import requests
from django.db import transaction

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup() # initialize django for this file

import csv # built-in py tool kit for reading data files arranged in rows and columns
from locations.models import City


# metro area data -- BEA
metro_data_file = open("locations/data/census/2024_Gaz_cbsa_national.txt", encoding="utf-8")
# reader is an object
reader = csv.DictReader(metro_data_file, delimiter="\t" )

with transaction.atomic():

    for row in reader:
        # "Portland-South Portland, ME Metro Area" -> "Portland-South Portland" + "ME"
        place, state_metro = row["NAME"].split(", ")
        state = state_metro.split(" ")[0] # remove the metro from state

        # skip PR
        if state == "PR":
            continue

        # call city model
        City.objects.update_or_create(
            metro_ID=row["GEOID"].strip(),
            defaults={
                "name": f"{place}",
                "state": state,
                "is_metro": row["CBSA_TYPE"].strip() == "1",
                "lat": float(row["INTPTLAT"]),
                "long": float(row["INTPTLONG"]),
            },
        )

metro_data_file.close()
print(City.objects.count())
