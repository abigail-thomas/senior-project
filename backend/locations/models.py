from django.db import models

# Create your models here.
# City model
class City(models.Model):
    '''
    Telling django what to store about each city -
    city code, city name, city's state
    Basically takes away the ambiguity of our first API approach

    The available columns in data file:
    CSAFP -
    GEOID - city's ID
    NAME - name + state
    CBSA_TYPE - 1 = metro 2 = micro
    ALAND - land area in meters
    AWATER - water area in meters
    ALAND_SQMI - land in square miles
    AWATER_SQMI - water in square miles
    INTPTLAT - latitude
    INTPTLONG - longitude
    '''

    city_ID = models.CharField(max_length=5, unique=True)
    name = models.CharField(max_length=200)
    state = models.CharField(max_length=20)
    is_metro = models.BooleanField()
    lat = models.FloatField()
    long = models.FloatField()



# After making any edits to a field, run 'makemigrations'


