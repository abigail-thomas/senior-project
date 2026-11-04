from django.shortcuts import get_object_or_404
from rest_framework.authentication import TokenAuthentication
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from .models import City, CityReview


def serialize_review(review, user):
    return {
        "id": review.pk,
        "username": review.author.username,
        "body": review.body,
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
        review = CityReview.objects.create(city=city, author=request.user, body=body.strip())
        return Response(serialize_review(review, request.user), status=201)
    try:
        page = max(1, int(request.query_params.get("page", 1)))
    except (TypeError, ValueError):
        return Response({"error": "Invalid page number."}, status=400)
    reviews = city.reviews.select_related("author")
    count = reviews.count()
    start = (page - 1) * 10
    return Response({
        "results": [serialize_review(r, request.user) for r in reviews[start:start + 10]],
        "count": count,
        "has_next": start + 10 < count,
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
