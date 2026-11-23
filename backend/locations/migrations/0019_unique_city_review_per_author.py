from django.db import migrations, models
from django.db.models import Exists, OuterRef, Q


def keep_newest_review(apps, schema_editor):
    CityReview = apps.get_model("locations", "CityReview")
    reviews = CityReview.objects.using(schema_editor.connection.alias)
    newer_reviews = reviews.filter(
        city_id=OuterRef("city_id"),
        author_id=OuterRef("author_id"),
    ).filter(
        Q(created_at__gt=OuterRef("created_at"))
        | Q(created_at=OuterRef("created_at"), pk__gt=OuterRef("pk"))
    )
    reviews.filter(Exists(newer_reviews)).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("locations", "0018_merge_20261111_1400"),
    ]

    operations = [
        migrations.RunPython(keep_newest_review, migrations.RunPython.noop),
        migrations.AddConstraint(
            model_name="cityreview",
            constraint=models.UniqueConstraint(
                fields=["city", "author"], name="unique_city_review_per_author"
            ),
        ),
    ]
