from django.urls import path
from . import views

urlpatterns = [
    path(
        'group/<int:group_id>/',
        views.calculate_balances,
        name='calculate-balances'
    ),
]