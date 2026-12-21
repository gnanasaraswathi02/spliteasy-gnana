from django.urls import path
from . import views

urlpatterns = [
    path('create/', views.create_group, name='create-group'),
    path('', views.get_groups, name='get-groups'),
    path('<int:group_id>/', views.get_group_details, name='get-group-details'),
    path('<int:group_id>/update/', views.update_group, name='update-group'),
    path('<int:group_id>/delete/', views.delete_group, name='delete-group'),
    path('<int:group_id>/add-member/', views.add_group_member, name='add-group-member'),
]