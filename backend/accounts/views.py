from django.shortcuts import render
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import UserProfile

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

    eating_out = request.data.get("eating_out", "")
    transportation = request.data.get("transportation", "")
    entertainment = request.data.get("entertainment", "")

    if not username or not email or not password:
        return Response(
            {"error": "One or more account fields are missing."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not city_id or not salary:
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

    try:
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password
        )

        UserProfile.objects.create(
            user=user,
            current_city_id=city_id,
            salary=salary,
            eating_out=eating_out,
            transportation=transportation,
            entertainment=entertainment,
        )

        token = Token.objects.create(user=user)

        return Response(
            {
                "token": token.key,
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
        {"token": token.key, "message": "User logged in successfully."},
        status=status.HTTP_200_OK,
    )