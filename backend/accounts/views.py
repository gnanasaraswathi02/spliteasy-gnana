
from rest_framework.decorators import api_view, permission_classes
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .serializers import RegisterSerializer


@api_view(['GET'])
def health_check(request):
    return Response({
        "success": True,
        "message": "Welcome to SplitEasy API!",
        "status": "Backend is running"
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):

    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        return Response({
            "success": True,
            "message": "User registered successfully!",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email
            }
        }, status=status.HTTP_201_CREATED)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    user = request.user

    return Response({
        "success": True,
        "message": "User profile retrieved successfully!",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email
        }
    })
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_user(request):
    try:
        refresh_token = request.data.get('refresh')

        if not refresh_token:
            return Response({
                "success": False,
                "message": "Refresh token is required."
            }, status=status.HTTP_400_BAD_REQUEST)

        token = RefreshToken(refresh_token)
        token.blacklist()

        return Response({
            "success": True,
            "message": "Logged out successfully!"
        }, status=status.HTTP_200_OK)

    except Exception:
        return Response({
            "success": False,
            "message": "Invalid refresh token."
        }, status=status.HTTP_400_BAD_REQUEST)