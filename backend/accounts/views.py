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
from .models import UserProfile, FavoriteCity, SavedBudget
from rest_framework.authentication import TokenAuthentication
from locations.models import City

# Create your views here.
User = get_user_model()

def money(value):
    # empty fields come through as "" which FloatField rejects
    if value in (None, ""):
        return None
    return float(value)

@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    first_name = request.data.get("first_name", "").strip()
    last_name = request.data.get("last_name", "").strip()
    username = request.data.get("username", "").strip()
    email = request.data.get("email", "").strip()
    password = request.data.get("password", "")

    if not username or not email or not password:
        return Response(
            {"step": "account", "error": "One or more account fields are missing."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(username=username).exists():
        return Response(
            {"step": "account", "error": "Username already exists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(email=email).exists():
        return Response(
            {"step": "account", "error": "Email already exists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_password(password)
    except ValidationError as error:
        return Response(
            {
                "step": "account",
                "error": "Password does not meet the requirements.",
                "details": error.messages
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if request.query_params.get("validate_account") == "1":
        return Response(status=status.HTTP_204_NO_CONTENT)

    city_id = request.data.get("city_id")
    salary = request.data.get("salary")

    # EPI data
    adults = request.data.get("adults", 1)
    children = request.data.get("children", 0)
    housing_spend = money(request.data.get("housing_spend"))
    utilities_spend = money(request.data.get("utilities_spend"))
    food_spend = money(request.data.get("food_spend"))
    transportation_spend = money(request.data.get("transportation_spend"))
    healthcare_spend = money(request.data.get("healthcare_spend"))
    childcare_spend = money(request.data.get("childcare_spend"))
    other_spend = money(request.data.get("other_spend"))

    if not city_id or salary is None or salary == "":
        return Response(
            {"error": "City and salary are required."},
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
                first_name=first_name, last_name=last_name,
                username=username, email=email, password=password
            )
            UserProfile.objects.create(
                user=user, current_city=city, salary=salary,
                adults=adults, children=children,
                housing_spend=housing_spend,
                utilities_spend=utilities_spend,
                food_spend=food_spend,
                transportation_spend=transportation_spend,
                healthcare_spend=healthcare_spend,
                childcare_spend=childcare_spend,
                other_spend=other_spend,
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
            "first_name": user.first_name,
            "last_name": user.last_name,
            "username": user.username,
            "email": user.email,
            "city": {
                "id": user_profile.current_city.id,
                "place_ID": user_profile.current_city.place_ID,
                "name": user_profile.current_city.name,
                "state": user_profile.current_city.state,
            } if user_profile.current_city else None,
            "salary": user_profile.salary,
            "adults": user_profile.adults,
            "children": user_profile.children,
            "housing_spend": user_profile.housing_spend,
            "utilities_spend": user_profile.utilities_spend,
            "food_spend": user_profile.food_spend,
            "transportation_spend": user_profile.transportation_spend,
            "healthcare_spend": user_profile.healthcare_spend,
            "childcare_spend": user_profile.childcare_spend,
            "other_spend": user_profile.other_spend,
        })

    username = request.data.get("username", "").strip()
    email = request.data.get("email", "").strip()
    city_id = request.data.get("city_id")
    salary = request.data.get("salary")
    adults = request.data.get("adults")
    children = request.data.get("children")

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
        user.first_name = request.data.get("first_name", "").strip()
        user.last_name = request.data.get("last_name", "").strip()
        user.username = username
        user.email = email
        user.save()

        user_profile.current_city = city
        user_profile.salary = salary
        user_profile.adults = int(adults) if adults else 1
        user_profile.children = int(children) if children else 0
        user_profile.housing_spend = money(request.data.get("housing_spend"))
        user_profile.utilities_spend = money(request.data.get("utilities_spend"))
        user_profile.food_spend = money(request.data.get("food_spend"))
        user_profile.transportation_spend = money(request.data.get("transportation_spend"))
        user_profile.healthcare_spend = money(request.data.get("healthcare_spend"))
        user_profile.childcare_spend = money(request.data.get("childcare_spend"))
        user_profile.other_spend = money(request.data.get("other_spend"))
        user_profile.save()

    return Response({
        "message": "Profile updated successfully."
    })

@api_view(["GET"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def favorites(request):
    # Only load favorites belonging to the signed-in user.
    saved = FavoriteCity.objects.filter(user=request.user).select_related("city")
    cities = []
    for favorite in saved:
        cities.append({
            "place_ID": favorite.city.place_ID,
            "name": favorite.city.name,
            "state": favorite.city.state,
        })
    return Response(cities)


@api_view(["PUT", "DELETE"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def favorite_city(request, place_id):
    city = City.objects.filter(place_ID=place_id).first()
    if city is None:
        return Response({"error": "City not found."}, status=status.HTTP_404_NOT_FOUND)
    if request.method == "PUT":
        # Saving again should not create a duplicate.
        FavoriteCity.objects.get_or_create(user=request.user, city=city)
        return Response({"place_ID": city.place_ID, "name": city.name, "state": city.state})
    FavoriteCity.objects.filter(user=request.user, city=city).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["POST"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def change_password(request):
    current_password = request.data.get("current_password")
    new_password = request.data.get("new_password")
    confirm_password = request.data.get("confirm_password")

    if not all(
        isinstance(value, str) and value
        for value in (current_password, new_password, confirm_password)
    ):
        return Response(
            {"error": "Please complete all password fields."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not request.user.check_password(current_password):
        return Response(
            {"error": "Your current password is incorrect."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if new_password != confirm_password:
        return Response(
            {"error": "Your new passwords do not match."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if current_password == new_password:
        return Response(
            {"error": "Choose a different password from your current one."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        validate_password(new_password, user=request.user)
    except ValidationError as error:
        return Response(
            {
                "error": "Password does not meet the requirements.",
                "details": error.messages,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    request.user.set_password(new_password)
    request.user.save(update_fields=["password"])

    return Response(
        {"message": "Password changed successfully."},
        status=status.HTTP_200_OK,
    )

@api_view(["GET", "POST"])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def save_budget(request):
    if request.method == "GET":
        budgets = SavedBudget.objects.filter(user=request.user)
        return Response([
            {
                "id": saved.id,
                "name": saved.name,
                "budget": saved.budget,
                "created_at": saved.created_at,
            }
            for saved in budgets
        ])

    
    name = request.data.get("name", "")
    budget = request.data.get("budget")

    if not isinstance(name, str) or not name.strip():
        return Response(
            {"error": "Enter a name for this budget."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(name.strip()) > 100:
        return Response(
            {"error": "Budget names must be 100 characters or fewer."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not isinstance(budget, dict):
        return Response(
            {"error": "Budget data is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    saved = SavedBudget.objects.create(
        user=request.user,
        name=name.strip(),
        budget=budget,
    )

    return Response(
        {
            "id": saved.id,
            "name": saved.name,
            "budget": saved.budget,
            "created_at": saved.created_at.isoformat(),
        },
        status=status.HTTP_201_CREATED,
    )