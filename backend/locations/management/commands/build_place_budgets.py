'''
fills the PlaceHeatMaps table
one row per place per household type

adjusted_budget = EPI total - EPI housing + scaled Census rent

    scaled Census rent =
    median_rent * 12
    * (EPI housing for this household / EPI housing for 1p0c)

    (same county, so a single adult's scale is exactly 1.0)

'''

from django.core.management.base import BaseCommand
from django.db import transaction

from locations.models import City, CensusCost, CountyCost, PlaceHeatMaps
from locations.affordability_score import CENSUS_YEAR, EPI_YEAR


HOUSEHOLDS = [f"{adults}p{children}c" for adults in (1, 2) for children in range(5)]
BASE_HOUSEHOLD = "1p0c"


def scaled_annual_rent(median_rent, epi_housing, base_epi_housing):
    # Census monthly rent -> annual, scaled by how EPI housing grows with household size
    scale = epi_housing / base_epi_housing
    return median_rent * 12 * scale


def adjusted_budget(epi_total, epi_housing, annual_rent):
    return epi_total - epi_housing + annual_rent


class Command(BaseCommand):
    # the message shown when u run python manage.py help
    help = "Precompute adjusted budgets and general scores for every place and household type."

    # optional flag: --dry-run calculates everything but doesn't save
    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true")

    # what runs when you type: python manage.py build_place_budgets
    def handle(self, *args, **options):
        census_year = CENSUS_YEAR
        epi_year = EPI_YEAR

        # load every EPI row for this year in ONE query
        # result: {(county_fips, family_type): (total, housing)}
        epi = {
            (row["county_fips"], row["family_type"]):
            (row["total"], row["housing"])

            for row in CountyCost.objects.filter(year=epi_year).values(
                "county_fips", "family_type", "total", "housing"
            )
        }

        # load every Census row for this year in ONE query
        # result: {place_id: (median_rent, median_income)}
        census = {
            row["place_id"]:
            (row["median_rent"], row["housing_costs"], row["median_income"])

            for row in CensusCost.objects.filter(year=census_year).values(
                "place_id", "median_rent", "housing_costs", "median_income"
            )
        }

        # only real places (not metro rows) that have a Census ID and a county
        places = (
            City.objects.filter(
                is_metro=False,
                place_ID__isnull=False,
                county_fips__isnull=False,
            )
            .exclude(county_fips="")
            .values("id", "county_fips")
        )

        # collect new rows here, then save them all at once at the end
        rows = []

        # count why places get left out, so the dry run can show data problems
        skipped = {"no_census_rent": 0, "no_epi_data": 0, "bad_budget": 0}

        # go through each city one at a time
        for place in places:
            place_id = place["id"]
            fips = place["county_fips"]

            # look up this city's Census numbers (None, None if it has no Census row)
            median_rent, housing_costs, median_income = census.get(place_id, (None, None, None))
            if median_rent:
                monthly_housing = median_rent
            elif housing_costs:
                monthly_housing = housing_costs
            else:
                skipped["no_census_rent"] += 1
                continue

            # the single-adult EPI row for this county is the baseline for scaling rent
            base = epi.get((fips, BASE_HOUSEHOLD))
            if base is None or not base[1]:
                skipped["no_epi_data"] += 1
                continue
            base_housing = base[1]

            # calculate a budget for each of the 10 household types
            for household in HOUSEHOLDS:

                # this county's EPI numbers for this household type
                epi_row = epi.get((fips, household))
                if epi_row is None or epi_row[0] is None or epi_row[1] is None:
                    skipped["no_epi_data"] += 1
                    continue
                epi_total, epi_housing = epi_row

                # the formula: swap EPI housing for scaled Census rent
                annual_rent = scaled_annual_rent(monthly_housing, epi_housing, base_housing)
                budget = adjusted_budget(epi_total, epi_housing, annual_rent)
                if budget <= 0:
                    skipped["bad_budget"] += 1
                    continue

                # non-personalized score: city's median income vs. this budget
                general_score = None
                if median_income and median_income > 0:
                    general_score = min(round(median_income / budget * 50), 100)
                # build the row in memory (not saved yet)
                rows.append(
                    PlaceHeatMaps(
                        place_id=place_id,
                        household=household,
                        census_year=census_year,
                        epi_year=epi_year,
                        epi_total=epi_total,
                        epi_housing=epi_housing,
                        annual_rent=round(annual_rent, 2),
                        adjusted_budget=round(budget, 2),
                        general_score=general_score,
                    )
                )


        # print a summary of what was calculated
        self.stdout.write(
            f"Calculated {len(rows)} rows "
            f"(Census {census_year}, EPI {epi_year}). Skipped: {skipped}"
        )

        # --dry-run stops here, before touching the database
        if options["dry_run"]:
            self.stdout.write(self.style.WARNING("Dry run: nothing saved."))
            return

        # replace this year's rows all at once; if anything fails, it all rolls back
        with transaction.atomic():
            PlaceHeatMaps.objects.filter(census_year=census_year, epi_year=epi_year).delete()
            PlaceHeatMaps.objects.bulk_create(rows, batch_size=2000)

        self.stdout.write(self.style.SUCCESS(f"Saved {len(rows)} rows."))