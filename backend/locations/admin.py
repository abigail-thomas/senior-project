from django.contrib import admin
from .models import City, CityReview, CensusCost, MetroCost

admin.site.register(City)
admin.site.register(CensusCost)
admin.site.register(MetroCost)
admin.site.register(CityReview)
