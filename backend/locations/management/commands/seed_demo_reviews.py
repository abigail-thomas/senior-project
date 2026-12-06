import random
from itertools import product

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import DEFAULT_DB_ALIAS, connections, transaction

from locations.models import City, CityReview


# Census place IDs select the city pages even when a metro has the same name.
CITIES = {
    "1238250": (
        ("having Lake Hollingsworth nearby for a walk", "spending Saturday mornings downtown",
         "easy access to parks and lakes", "the quieter pace between Tampa and Orlando"),
        ("commutes along I-4 can eat up a lot of time", "getting around without a car takes planning",
         "summer humidity cuts into outdoor time", "housing near the lakes can stretch the budget"),
    ),
    "3651000": (
        ("running most errands without a car", "having food from so many places within subway reach",
         "finding something to do on a weeknight", "having groceries and takeout within walking distance"),
        ("rent can swallow a big share of a paycheck", "apartments can feel cramped for the price",
         "late-night noise varies a lot by block", "subway transfers can make a short trip feel long"),
    ),
    "4810768": (
        ("the variety of local taco spots", "being close enough for a day trip to South Padre",
         "taking walks on the city's trails", "a slower pace than in a major Texas metro"),
        ("summer heat makes afternoon errands tiring", "a car makes most errands easier",
         "some specialty shopping takes a longer drive", "storm season takes some planning"),
    ),
    "4840276": (
        ("the courthouse square and its small shops", "the quiet pace on weeknights",
         "being close to the Colorado River", "seeing familiar faces on everyday errands"),
        ("some appointments can mean driving out of town", "late-night food choices are limited",
         "finding the right rental can take time", "a car is handy even for routine errands"),
    ),
    "4164900": (
        ("walking at Riverfront Park", "being close to Willamette Valley day trips",
         "having green spaces close to town", "downtown coffee shops and weekend stops"),
        ("gray stretches can drag on through winter", "bridge traffic can slow trips across the river",
         "some neighborhoods are easier with a car", "rent can feel steep near my favorite areas"),
    ),
    "3240000": (
        ("having plenty to do away from the Strip", "getting out to Red Rock Canyon",
         "the range of off-Strip restaurants", "being able to run errands after a late shift"),
        ("summer cooling bills can add up", "cross-town trips can take a while",
         "the desert heat changes when I can get outside", "traffic near the Strip can spill into routine drives"),
    ),
    "4876000": (
        ("the trails at Cameron Park", "having the Brazos riverfront nearby",
         "the mix of quiet neighborhoods and college-town events", "easy weekend drives to other Central Texas cities"),
        ("I-35 traffic can slow routine drives", "summer afternoons are rough outside",
         "many errands are easier with a car", "rental choices can feel thin near campus"),
    ),
    "2255000": (
        ("the neighborhood restaurants", "hearing live music on an ordinary weeknight",
         "walks through City Park", "having local festivals to look forward to"),
        ("storm preparations take time and money", "rough streets can make short drives feel long",
         "humidity can keep me indoors in summer", "housing costs can vary sharply from block to block"),
    ),
    "1245000": (
        ("the Cuban food and coffee in Little Havana", "being close enough for beach trips",
         "the variety of neighborhood restaurants", "warm winter days outside"),
        ("rent can stretch the monthly budget", "traffic can eat into an evening",
         "summer downpours can disrupt plans", "parking can add a lot to a night out"),
    ),
    "1253000": (
        ("walking around Lake Eola", "the restaurants around Mills 50",
         "having parks and lakes for weekend walks", "the variety of things to do beyond the theme parks"),
        ("tourist traffic can spill onto familiar routes", "summer storms can break up afternoon plans",
         "driving across the area takes longer than it looks", "rent near the areas I like can stretch the budget"),
    ),
}

# Each frame combines one local benefit with one local drawback.
FRAMES = {
    1: (
        "Even with {good}, I would look elsewhere. For my routine, {bad}.",
        "I can see the appeal of {good}. The dealbreaker for me is that {bad}.",
    ),
    2: (
        "I enjoyed {good}, but {bad}. That wore on me enough that I'd pick somewhere else.",
        "The best part was {good}. In everyday life, though, {bad}, and it got old fast.",
    ),
    3: (
        "I like {good}, but {bad}. I'd weigh both before moving here.",
        "What keeps me on the fence is that {bad}. I do appreciate {good}.",
        "Some weeks, {bad}. Other weeks, I'm glad I have time for {good}. It balances out.",
    ),
    4: (
        "I could see myself staying here for {good}. My biggest gripe is that {bad}.",
        "Most weeks I'm happy with {good}. I just wish it were easier to deal with the fact that {bad}.",
        "I would recommend it if you value {good}. Just plan around the fact that {bad}.",
    ),
    5: (
        "I'd gladly live here again. I love {good}, even if {bad}.",
        "I look forward to {good} every week. Sure, {bad}, but I'd still choose this city again.",
        "The reason I'd stay is {good}. I've gotten used to the fact that {bad}.",
    ),
}

ADJECTIVES = ("jolly", "quiet", "curious", "sunny", "cozy", "sleepy", "brisk", "cheerful", "clever", "mellow")
NOUNS = ("monkey", "otter", "badger", "fox", "robin", "panda", "gecko", "moose", "sparrow", "raccoon")
OLD_REVIEW_PREFIX = "Demo review · "

RATING_COUNTS = {1: 8, 2: 12, 3: 22, 4: 32, 5: 26}


def demo_reviews(city):
    rng = random.Random(city.place_ID)
    reviews = []
    for rating, count in RATING_COUNTS.items():
        bodies = [
            frame.format(good=good, bad=bad)
            for frame, good, bad in product(FRAMES[rating], *CITIES[city.place_ID])
        ]
        reviews.extend((rating, body) for body in rng.sample(bodies, count))
    rng.shuffle(reviews)
    return reviews


class Command(BaseCommand):
    help = "Seed or refresh 100 synthetic reviews per selected city to a development SQLite database."

    def add_arguments(self, parser):
        parser.add_argument("--apply", action="store_true", help="Create synthetic reviews or replace reviews from the original seed.")

    def handle(self, *args, **options):
        if not settings.DEBUG or connections[DEFAULT_DB_ALIAS].vendor != "sqlite":
            raise CommandError("Use a development SQLite database with DEBUG enabled.")

        cities = City.objects.in_bulk(CITIES, field_name="place_ID")
        missing = CITIES.keys() - cities.keys()
        if missing:
            raise CommandError("Import the missing census places first: " + ", ".join(sorted(missing)))

        for place_id in CITIES:
            city = cities[place_id]
            self.stdout.write(f"{city.name}, {city.state} ({place_id}): 100 demo reviews")

        if not options["apply"]:
            self.stdout.write("Preview only. Use --apply to write to this database.")
            return

        User = get_user_model()
        created = 0
        updated = 0
        renamed = 0
        with transaction.atomic():
            authors = []
            for index in range(len(ADJECTIVES) * len(NOUNS)):
                original_username = f"demo-reviewer-{index + 1:03d}"
                email = f"{original_username}@example.invalid"
                row, column = divmod(index, len(NOUNS))
                previous_username = f"{ADJECTIVES[row]}{NOUNS[column]}{10 + (index * 37 + 76) % 90}"

                # Rotate both words in seed order, including across row boundaries.
                adjective = ADJECTIVES[column]
                noun_index = (row + column) % len(NOUNS)
                noun = NOUNS[noun_index]
                previous_index_for_pair = column * len(NOUNS) + noun_index
                # Shift the suffix so this pair's old username cannot collide during renames.
                suffix = 10 + (previous_index_for_pair * 37 + 77) % 90
                username = f"{adjective}{noun}{suffix}"
                candidates = list(User.objects.filter(email=email))
                if len(candidates) > 1:
                    raise CommandError(f"Multiple accounts match seed identity {email}.")
                author = candidates[0] if candidates else None
                if author is not None and (
                    author.username not in (original_username, previous_username, username)
                    or author.is_active or author.has_usable_password()
                    or author.is_staff or author.is_superuser
                ):
                    raise CommandError(f"Account {author.username} does not match the seed account.")
                if User.objects.filter(username=username).exclude(pk=getattr(author, "pk", None)).exists():
                    raise CommandError(f"Username {username} is already in use.")
                if author is None:
                    author = User.objects.create(
                        username=username, email=email, is_active=False, password="!",
                    )
                elif author.username != username:
                    author.username = username
                    author.save(update_fields=["username"])
                    renamed += 1
                authors.append(author)

            for place_id in CITIES:
                city = cities[place_id]
                for author, (rating, body) in zip(authors, demo_reviews(city), strict=True):
                    review, was_created = CityReview.objects.get_or_create(
                        city=city, author=author, defaults={"rating": rating, "body": body}
                    )
                    if was_created:
                        created += 1
                    elif review.body.startswith(OLD_REVIEW_PREFIX):
                        review.rating = rating
                        review.body = body
                        review.save(update_fields=["rating", "body"])
                        updated += 1

        self.stdout.write(self.style.SUCCESS(
            f"Created {created} synthetic reviews and refreshed {updated} original seed reviews. Renamed {renamed} seed accounts."
        ))