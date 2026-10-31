from django.urls import path
from . import views

urlpatterns = [
    path("favorites/", views.favorites, name="favorites"),
    path("favorites/<str:place_id>/", views.favorite_city, name="favorite_city"),
    path("register/", views.register, name="register"),
    path("login/", views.login, name="login"),
    path("profile/", views.profile, name="profile"),
    path("change-password/", views.change_password, name="change_password"),
    path("budgets/", views.save_budget, name="save_budget"),
]