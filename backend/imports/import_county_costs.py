'''
loads the EPI data

'''


import os
import django
from django.db import transaction

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

import openpyxl # python library for reading excel files

from locations.models import CountyCost

EPI_FILE = "locations/data/epi/fbc_data_2026.xlsx"
YEAR = 2026 # its actually 2025 data , but published 2026

# like csv.DictReader but for excel sheets
workbook = openpyxl.load_workbook(EPI_FILE, read_only=True)
sheet = workbook["County"]

saved_counties = 0

with transaction.atomic():
    # this is like for row in reader
    for row in sheet.iter_rows(min_row=3, values_only=True):

        county_fips = str(row[2]).zfill(5)
        # pads w leading zeros
        # so 1001 becomes 01001 to match our geocorr codes

        CountyCost.objects.update_or_create(
            county_fips=county_fips,
            family_type=row[4],
            year=YEAR,
            defaults={
                "county_name": row[3],
                "state": row[1],
                "housing": row[13],
                "food": row[14],
                "transportation": row[15],
                "healthcare": row[16],
                "other_necessities": row[17],
                "childcare": row[18],
                "taxes": row[19],
                "total": row[20],
                "median_family_income": row[21],
            },
        )

        saved_counties += 1

        # debuggin just updates every 1000 imports so we know its not frozen
        if saved_counties % 1000 == 0:
            print(f"  {saved_counties} rows...")

workbook.close()
print(f"{saved_counties} county budget rows saved")

