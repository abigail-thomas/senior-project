import os
import django
import requests
from django.db import transaction

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from dotenv import load_dotenv
load_dotenv()

from locations.models import City, MetroCost

BEA_API_KEY = os.environ["BEA_API_KEY"]
BEA_URL = "https://apps.bea.gov/api/data/"
YEAR = 2024

# BEA's line codes and the model field each one maps to
LINE_CODES = {
    "1": "all_items",
    "2": "goods",
    "3": "housing",
    "4": "utilities",
    "5": "other_services",
}

bea_params = {
    "UserID": BEA_API_KEY,
    "method": "GetData",
    "datasetname": "Regional",
    "TableName": "MARPP",
    "LineCode": "1",
    "GeoFips": "MSA",   # all metro statistical areas at once
    "Year": YEAR,
    "ResultFormat": "JSON",
}

# same thing in census costs import, BEA sends "(NA)" when null so send None instead
def clean(value):
    if value == "(NA)":
        return None

    return float(value)

# if we wanted to only get metro cities
# cities = City.objects.filter(is_metro == 1)

# collect everything before saving, so each metro gets one row with all five values
# metro_ID -> {"goods": 96.24, "housing": 123.37, ...}
metro_values = {}

for bea_code in LINE_CODES:

    bea_params["LineCode"] = bea_code

    bea_response = requests.get(BEA_URL, params=bea_params)
    bea_data = bea_response.json()

    # BEA returns status 200 even when the request failed, so check for an error
    if "Error" in bea_data["BEAAPI"]:
        print(data["BEAAPI"]["Error"])
        continue

    rows = bea_data["BEAAPI"]["Results"]["Data"]
    field_name = LINE_CODES[bea_code]

    print(f"{field_name}: {len(rows)} metros")

    for row in rows:
        metro_id = row["GeoFips"]

        # add the metro top the dict
        if metro_id not in metro_values:
            metro_values[metro_id] = {}

        metro_values[metro_id][field_name] = clean(row["DataValue"])


# for debuggin
saved = 0
skipped = 0

with transaction.atomic():
    for metro_id in metro_values:

        metro = City.objects.filter(metro_ID=metro_id).first()

        if metro == None:
            skipped += 1
            continue

        MetroCost.objects.update_or_create(
            metro_area=metro,
            year=YEAR,
            defaults=metro_values[metro_id],
        )

        saved += 1

print(f"{saved} saved")
print(f"{skipped} metros from BEA with no row in our database")