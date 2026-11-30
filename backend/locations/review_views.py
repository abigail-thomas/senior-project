from django.db.models import Avg, Count, F
from django.shortcuts import get_object_or_404
from rest_framework.authentication import TokenAuthentication
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from .models import City, CityReview, city_average_rating


def serialize_review(review, user):
    return {
        "id": review.pk,
        "username": review.author.username,
        "body": review.body,
        "rating": review.rating,
        "created_at": review.created_at.isoformat(),
        "is_owner": user.is_authenticated and review.author_id == user.pk,
    }


@api_view(["GET", "POST"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticatedOrReadOnly])
def city_reviews(request, place_id):
    city = get_object_or_404(City, place_ID=place_id)
    if request.method == "POST":
        body = request.data.get("body")
        if not isinstance(body, str) or not body.strip() or len(body.strip()) > 2000:
            return Response({"error": "Write a review between 1 and 2,000 characters."}, status=400)
        rating = request.data.get("rating")
        if type(rating) is not int or not 1 <= rating <= 5:
            return Response({"error": "Choose a whole-star rating from 1 to 5."}, status=400)
        review, created = CityReview.objects.get_or_create(
            city=city,
            author=request.user,
            defaults={"body": body.strip(), "rating": rating},
        )
        if not created:
            return Response({
                "error": "Delete your previous review before posting another review for this city.",
                "existing_review": serialize_review(review, request.user),
            }, status=409)
        return Response(serialize_review(review, request.user), status=201)
    try:
        page = max(1, int(request.query_params.get("page", 1)))
    except (TypeError, ValueError):
        return Response({"error": "Invalid page number."}, status=400)
    reviews = city.reviews.select_related("author")
    summary = reviews.aggregate(average_rating=Avg("rating"), rating_count=Count("rating"))
    rating_filter = request.query_params.get("rating", "")
    if rating_filter:
        if rating_filter not in {"1", "2", "3", "4", "5"}:
            return Response({"error": "Invalid rating filter."}, status=400)
        reviews = reviews.filter(rating=int(rating_filter))
    sort = request.query_params.get("sort", "newest")
    ordering = {
        "newest": ["-created_at", "-id"],
        "oldest": ["created_at", "id"],
        "highest": [F("rating").desc(nulls_last=True), "-created_at", "-id"],
        "lowest": [F("rating").asc(nulls_last=True), "-created_at", "-id"],
    }
    if sort not in ordering:
        return Response({"error": "Invalid review sort."}, status=400)
    reviews = reviews.order_by(*ordering[sort])
    count = reviews.count()
    page = min(page, max(1, (count + 9) // 10))
    start = (page - 1) * 10
    return Response({
        "results": [serialize_review(r, request.user) for r in reviews[start:start + 10]],
        "count": count,
        "page": page,
        "range_start": start + 1 if count else 0,
        "range_end": min(start + 10, count),
        "has_next": start + 10 < count,
        **summary,
    })


@api_view(["DELETE"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticatedOrReadOnly])
def delete_review(request, place_id, review_id):
    review = get_object_or_404(CityReview, pk=review_id, city__place_ID=place_id)
    if review.author_id != request.user.pk:
        return Response({"error": "You can only delete your own reviews."}, status=403)
    review.delete()
    return Response(status=204)


@api_view(["GET"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def my_reviews(request):
    reviews = (
        CityReview.objects.filter(author=request.user)
        .select_related("city", "author")
        .annotate(average_rating=city_average_rating("city_id"))
    )
    return Response([
        {
            **serialize_review(review, request.user),
            "city": {
                "place_ID": review.city.place_ID,
                "name": review.city.name,
                "state": review.city.state,
                "average_rating": review.average_rating,
            },
        }
        for review in reviews
    ])
