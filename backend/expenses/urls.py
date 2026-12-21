from django.urls import path
from . import views

urlpatterns = [
    path('create/', views.create_expense, name='create-expense'),
    path('', views.get_expenses, name='get-expenses'),
    path('<int:expense_id>/', views.get_expense_details, name='get-expense-details'),
    path('<int:expense_id>/update/', views.update_expense, name='update-expense'),
    path('<int:expense_id>/delete/', views.delete_expense, name='delete-expense'),
]