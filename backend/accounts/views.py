from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.db import transaction
from decimal import Decimal, InvalidOperation
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from .models import UserProfile
from rest_framework.authentication import TokenAuthentication
from locations.models import City

# Create your views here.
User = get_user_model()

@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get("username", "").strip()
    email = request.data.get("email", "").strip()
    password = request.data.get("password", "")

    city_id = request.data.get("city_id")
    salary = request.data.get("salary")

    # EPI data
    adults = request.data.get("adults", 1)
    children = request.data.get("children", 0)

    eating_out = request.data.get("eating_out", "")
    transportation = request.data.get("transportation", "")
    entertainment = request.data.get("entertainment", "")

    if not username or not email or not password:
        return Response(
            {"error": "One or more account fields are missing."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not city_id or salary is None or salary == "":
        return Response(
            {"error": "City and salary are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(username=username).exists():
        return Response(
            {"error": "Username already exists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(email=email).exists():
        return Response(
            {"error": "Email already exists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_password(password)
    except ValidationError as error:
        return Response(
            {
                "error": "Password does not meet the requirements.",
                "details": error.messages
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    city = City.objects.filter(pk=city_id).first()
    if city is None:
        return Response({"error": "Please select a valid city."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        salary = Decimal(str(salary))
        if not salary.is_finite() or salary < 0 or salary > Decimal("9999999999.99"):
            raise InvalidOperation
    except (InvalidOperation, ValueError, TypeError):
        return Response({"error": "Please enter a valid salary."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        with transaction.atomic():
            user = User.objects.create_user(
                username=username, email=email, password=password
            )
            UserProfile.objects.create(
                user=user, current_city=city, salary=salary,
                adults=adults, children=children,
                eating_out=eating_out, transportation=transportation,
                entertainment=entertainment,
            )
            token = Token.objects.create(user=user)

        return Response(
            {
                "token": token.key,
                "username": user.username,
                "message": "User registered successfully."
            },
            status=status.HTTP_201_CREATED,
        )

    except Exception:
        return Response(
            {"error": "Could not create user profile."},
            status=status.HTTP_400_BAD_REQUEST,
        )

@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get("username", "").strip()
    password = request.data.get("password", "")


    user = authenticate(request, username=username, password=password)

    if user is None:
        return Response(
            {"error": "Invalid username or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    token, created = Token.objects.get_or_create(user=user)
    return Response(
        {
            "token": token.key,
            "username": user.username,
            "message": "User logged in successfully."
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET", "PUT"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def profile(request):
    user = request.user
    user_profile = UserProfile.objects.filter(user=user).first()
    if user_profile is None:
        return Response({"error": "Profile not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "GET":
        return Response({
            "username": user.username,
            "email": user.email,
            "city": {
                "id": user_profile.current_city.id,
                "name": user_profile.current_city.name,
                "state": user_profile.current_city.state,
            } if user_profile.current_city else None,
            "salary": user_profile.salary,
            "eating_out": user_profile.eating_out,
            "transportation": user_profile.transportation,
            "entertainment": user_profile.entertainment,
        })

    username = request.data.get("username", "").strip()
    email = request.data.get("email", "").strip()
    city_id = request.data.get("city_id")
    salary = request.data.get("salary")

    if not username or not email or not city_id or salary is None or salary == "":
        return Response(
            {"error": "Username, email, city, and salary are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(username=username).exclude(id=user.id).exists():
        return Response(
            {"error": "Username already exists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(email=email).exclude(id=user.id).exists():
        return Response(
            {"error": "Email already exists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    city = City.objects.filter(pk=city_id).first()
    if city is None:
        return Response({"error": "Please select a valid city."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        salary = Decimal(str(salary))
        if not salary.is_finite() or salary < 0 or salary > Decimal("9999999999.99"):
            raise InvalidOperation
    except (InvalidOperation, ValueError, TypeError):
        return Response({"error": "Please enter a valid salary."}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        user.username = username
        user.email = email
        user.save()

        user_profile.current_city = city
        user_profile.salary = salary
        user_profile.eating_out = request.data.get("eating_out", "")
        user_profile.transportation = request.data.get("transportation", "")
        user_profile.entertainment = request.data.get("entertainment", "")
        user_profile.save()

    return Response({
        "message": "Profile updated successfully."
    })