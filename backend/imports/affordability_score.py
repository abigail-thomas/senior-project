'''
this is an affordability score using Census data, saves into CensusCost

Its using the rent_as_a_percent_of_income and the price to income ratio
run once, then its stored

EPI wll be later, per request bc it involves user preferences like salary

run this after import_census_costs, since it reads those numbers

'''

import os
import django
from django.db import transaction

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from locations.models import CensusCost

YEAR = 2024

# currently a 50/50 split between the two parts
# but we can change if we want the rent % to be heavier
rent_weight = 0.5
price_to_income_weight = 0.5

# rent weight is a percentage
# price to income is a ratio
# we need to compare the two
