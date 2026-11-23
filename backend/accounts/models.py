from django.db import models
from django.contrib.auth.models import User
from locations.models import City


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)

    current_city = models.ForeignKey(
        City,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="user_profiles"
    )

    salary = models.DecimalField(max_digits=12, decimal_places=2)

    # for the EPI data
    adults = models.IntegerField(default=1)
    children = models.IntegerField(default=0)
    housing_spend = models.FloatField(null=True, blank=True)
    utilities_spend = models.FloatField(null=True, blank=True)
    food_spend = models.FloatField(null=True, blank=True)
    transportation_spend = models.FloatField(null=True, blank=True)
    healthcare_spend = models.FloatField(null=True, blank=True)
    childcare_spend = models.FloatField(null=True, blank=True)
    other_spend = models.FloatField(null=True, blank=True)

    def __str__(self):
        return self.user.username



class FavoriteCity(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="favorite_cities")
    city = models.ForeignKey(City, on_delete=models.CASCADE)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "city"], name="unique_user_favorite_city")
        ]
        ordering = ["id"]

class SavedBudget(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="saved_budgets",
    )
    name = models.CharField(max_length=100)
    budget = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.user.username}"
