from rest_framework.test import APITestCase

from .models import CensusCost, City, CountyCost


class AnonymousCostOfLivingTests(APITestCase):
    def test_cost_of_living_includes_default_breakdown_when_signed_out(self):
        place = City.objects.create(
            place_ID="1253000",
            name="Orlando",
            state="FL",
            is_metro=False,
            lat=28.5383,
            long=-81.3792,
            county_fips="12095",
        )
        CensusCost.objects.create(
            place=place,
            year=2024,
            median_rent=1747,
            median_income=72336,
        )
        CountyCost.objects.create(
            county_fips="12095",
            county_name="Orange County",
            state="FL",
            family_type="1p0c",
            year=2026,
            housing=19888,
            food=4500,
            transportation=12286,
            healthcare=5929,
            other_necessities=7572,
            childcare=0,
            taxes=10664,
            total=60840,
        )

        response = self.client.get(
            "/api/cost-of-living/",
            {"place_id": place.place_ID},
            secure=True,
        )

        self.assertEqual(response.status_code, 200)
        breakdown = response.data["breakdown"]
        self.assertEqual(breakdown["household"], "1p0c")
        self.assertEqual(breakdown["county"]["name"], "Orange County")
