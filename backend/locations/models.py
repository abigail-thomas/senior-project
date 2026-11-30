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

    # population data
    population = models.IntegerField(null=True, blank=True)
    # pretty sure we have the 2020 populaiton in here but we can update it they do that every year or something
    population_year = models.IntegerField(
        null=True,
        blank=True
    )

    # the fips code used to identify each county in a state
    county_fips = models.CharField(max_length=5, null=True, blank=True)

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
    affordability_score = models.FloatField(null=True, blank=True)


    def __str__(self):
        return f"{self.place.name} - {self.year}"

# we get the county-level prices from EPI's Family Budget Calculator
# map this to cities for more data on prices within city
class CountyCost(models.Model):
    county_fips = models.CharField(max_length=5)
    county_name = models.CharField(max_length=100)
    state = models.CharField(max_length=2)
    # 1p0c "1 person 0 children" through 2p4c "2 person 4 children"
    # we can add this as a dropdown later if we want!
    # or exclude it, but its here
    family_type = models.CharField(max_length=5)
    year = models.IntegerField()

    # the data we are obtaining from the EPI export
    housing = models.FloatField(null=True, blank=True)
    food = models.FloatField(null=True, blank=True)
    transportation = models.FloatField(null=True, blank=True)
    healthcare = models.FloatField(null=True, blank=True)
    other_necessities = models.FloatField(null=True, blank=True)
    childcare = models.FloatField(null=True, blank=True)
    taxes = models.FloatField(null=True, blank=True)
    total = models.FloatField(null=True, blank=True)
    median_family_income = models.FloatField(null=True, blank=True)

    class Meta:
        # no duplicates
        unique_together = ("county_fips", "family_type", "year")

    def __str__(self):
        return f"{self.county_name}, {self.state} - {self.family_type}"


# building the budget table that store's each city's adjusted budget for each of the
# 10 household types
# for the heat map to make loading faster
class PlaceHeatMaps(models.Model):

    place = models.ForeignKey(
        City,
        on_delete=models.CASCADE,
        related_name="heatmap_scores"
    )

    household = models.CharField(max_length=5)  # "1p0c" through "2p4c"
    census_year = models.IntegerField()
    epi_year = models.IntegerField()

    epi_total = models.FloatField()
    epi_housing = models.FloatField()
    annual_rent = models.FloatField()

    adjusted_budget = models.FloatField()
    general_score = models.IntegerField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["place", "household", "census_year", "epi_year"],
                name="unique_place_household_budget",
            )
        ]
        indexes = [
            models.Index(fields=["household", "census_year", "epi_year"]),
        ]

    def __str__(self):
        return f"{self.place.name}, {self.household} - {self.adjusted_budget}"

'''
After making any edits to a field run:
python manage.py makemigrations
python manage.py migrate

'''




class CityReview(models.Model):
    city = models.ForeignKey(City, on_delete=models.CASCADE, related_name="reviews")
    author = models.ForeignKey("auth.User", on_delete=models.CASCADE, related_name="city_reviews")
    rating = models.PositiveSmallIntegerField(null=True, blank=True, choices=[(n, str(n)) for n in range(1, 6)])
    body = models.TextField(max_length=2000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-id"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(rating__isnull=True) | models.Q(rating__gte=1, rating__lte=5),
                name="city_review_rating_range",
            ),
            models.UniqueConstraint(fields=["city", "author"], name="unique_city_review_per_author"),
        ]


def city_average_rating(city_id_field):
    return models.Subquery(
        CityReview.objects.filter(city_id=models.OuterRef(city_id_field))
        .order_by()
        .values("city_id")
        .annotate(average_rating=models.Avg("rating"))
        .values("average_rating")
    )
