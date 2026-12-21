
from django.urls import path
from . import views

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)

urlpatterns = [
    # Health Check
    path('health/', views.health_check, name='health-check'),

    # User Registration
    path('register/', views.register_user, name='register'),

    # User Login
    path('login/', TokenObtainPairView.as_view(), name='login'),

    # Refresh JWT Token
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('profile/', views.user_profile, name='user-profile'),
    path('logout/', views.logout_user, name='logout'),
]
