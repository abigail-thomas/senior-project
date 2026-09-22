'''
this is an affordability score using Census data

Its using the rent_as_a_percent_of_income and the price to income ratio
run once, then its stored

EPI wll be later, per request bc it involves user preferences like salary

'''

import os
import django
import requests
from django.db import transaction

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from dotenv import load_dotenv
load_dotenv()

from locations.models import CensusCost