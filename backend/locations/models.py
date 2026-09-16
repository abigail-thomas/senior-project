from django.db import models

# Create your models here.
# City model
class City(models.Model):
    '''
    Telling django what to store about each city with a metro area (BEA) -
    metro code, metro name, metros's state
    Basically takes away the ambiguity of our first API approach

    The available columns in data file:
    CSAFP -
    GEOID - metro areas's ID
    NAME - name + state
    CBSA_TYPE - 1 = metro 2 = micro
    ALAND - land area in meters
    AWATER - water area in meters
    ALAND_SQMI - land in square miles
    AWATER_SQMI - water in square miles
    INTPTLAT - latitude
    INTPTLONG - longitude
    '''

    metro_ID = models.CharField(
        max_length=5,
        unique=True, null=True,
        blank=True) # for the bea rpp data

    # for the census data
    place_ID = models.CharField(
        max_length=7,
        unique=True,
        null=True,
        blank=True)

    place_type = models.CharField(
        max_length=10,
        null=True,
        blank=True
    )

    # for example sanford.metro.metro_ID and get the Orlando metro area id
    # then orlando_metro.places.all() and get all places inside that mtro area (like sanford, winter park, etc..place_ID)
    # at least thats the idea im goin for this might be wrong
    metro_area = models.ForeignKey(
            "self",
            on_delete=models.SET_NULL,
            null=True,
            blank=True,
            related_name="places"
    )

    name = models.CharField(max_length=200)
    state = models.CharField(max_length=20)
    is_metro = models.BooleanField(default=False)
    lat = models.FloatField()
    long = models.FloatField()

# the BEA RPP scores
class MetroCost(models.Model):
    metro_area = models.ForeignKey(
            City,
            on_delete=models.CASCADE,
            related_name="metro_costs"
        )
    year = models.IntegerField()
    all_items = models.FloatField()
    goods = models.FloatField()
    housing = models.FloatField()
    utilities = models.FloatField()
    other_services = models.FloatField()

    def __str__(self):
        return f"{self.metro_area.name} - {self.year}"

# actual dollar amounts from census places
class CensusCost(models.Model):
    place = models.ForeignKey(
        City,
        on_delete=models.CASCADE,
        related_name="census_costs"
    )
    year = models.IntegerField()

    median_rent = models.FloatField(null=True, blank=True)
    median_income = models.FloatField(null=True, blank=True)
    housing_costs = models.FloatField(null=True, blank=True)
    median_home_value = models.FloatField(null=True, blank=True)
    rent_as_percent_income = models.FloatField(null=True, blank=True)
    population = models.FloatField(null=True, blank=True)

    def __str__(self):
        return f"{self.place.name} - {self.year}"

'''
After making any edits to a field run:
python manage.py makemigrations
python manage.py migrate
'''


