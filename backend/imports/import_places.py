import os
import django
from django.db import transaction

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

import csv

from locations.models import City

place_data_file = "locations/data/census/2024_Gaz_place_national.txt"


def import_places():
    created = 0
    updated = 0

    with open(place_data_file, "r", encoding="utf-8") as file:
        reader = csv.DictReader(
            file,
            delimiter="\t",
            skipinitialspace=True
        )

        # clean up header names trailing whitespaces
        reader.fieldnames = [
            field.strip()
            for field in reader.fieldnames
        ]

        with transaction.atomic():

            for row in reader:
                # clean up values
                row = {
                    key: value.strip()
                    for key, value in row.items()
                }

                # only import Florida for now
                # if row["USPS"] != "FL":
                    # continue

                # remove Puerto Rico
                if row["USPS"] == "PR":
                    continue

                place_id = row["GEOID"]

                # remove the Census suffix from the name
                name = row["NAME"]

                if name.endswith(" city"):
                    name = name[:-5]

                elif name.endswith(" town"):
                    name = name[:-5]

                elif name.endswith(" village"):
                    name = name[:-8]

                elif name.endswith(" CDP"):
                    name = name[:-4]

                place, was_created = City.objects.update_or_create(
                    place_ID=place_id,
                    defaults={
                        "name": name,
                        "state": row["USPS"],
                        "place_type": row["LSAD"],
                        "lat": float(row["INTPTLAT"]),
                        "long": float(row["INTPTLONG"]),
                    }
                )

                if was_created:
                    created += 1
                else:
                    updated += 1

    print(f"Created: {created}")
    print(f"Updated: {updated}")

if __name__ == "__main__":
   import_places()