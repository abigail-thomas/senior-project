
from django.contrib import admin
from django.urls import path
from . import views, review_views

urlpatterns = [
    path("reviews/mine/", review_views.my_reviews, name="my_reviews"),
    path("cities/<str:place_id>/reviews/", review_views.city_reviews, name="city_reviews"),
    path("cities/<str:place_id>/reviews/<int:review_id>/", review_views.delete_review, name="delete_city_review"),
    path("cost-of-living/", views.cost_of_living, name="cost_of_living"),
    path("cities/", views.cities, name="cities"),
    path("map/city/", views.city_metro_map, name="city_metro_map"),
    path("map/metro-scores/", views.metro_scores, name="metro_scores"),
    path("map/top-cities/", views.top_cities, name="top_cities"),
]