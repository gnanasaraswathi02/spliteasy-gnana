
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Group
from .serializers import GroupSerializer


# Create Group API
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_group(request):

    serializer = GroupSerializer(data=request.data)

    if serializer.is_valid():
        group = serializer.save(created_by=request.user)
        group.members.add(request.user)

        return Response({
            "success": True,
            "message": "Group created successfully!",
            "group": GroupSerializer(group).data
        }, status=status.HTTP_201_CREATED)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Get All Groups API
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_groups(request):

    groups = Group.objects.filter(members=request.user)
    serializer = GroupSerializer(groups, many=True)

    return Response({
        "success": True,
        "count": groups.count(),
        "groups": serializer.data
    }, status=status.HTTP_200_OK)


# Get Group Details API
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_group_details(request, group_id):

    try:
        group = Group.objects.get(
            id=group_id,
            members=request.user
        )

        serializer = GroupSerializer(group)

        return Response({
            "success": True,
            "group": serializer.data
        }, status=status.HTTP_200_OK)

    except Group.DoesNotExist:
        return Response({
            "success": False,
            "message": "Group not found."
        }, status=status.HTTP_404_NOT_FOUND)


# Update Group API
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_group(request, group_id):

    try:
        group = Group.objects.get(
            id=group_id,
            created_by=request.user
        )

        serializer = GroupSerializer(
            group,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()

            return Response({
                "success": True,
                "message": "Group updated successfully!",
                "group": serializer.data
            }, status=status.HTTP_200_OK)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    except Group.DoesNotExist:
        return Response({
            "success": False,
            "message": "Group not found or you are not the creator."
        }, status=status.HTTP_404_NOT_FOUND)
# Delete Group API
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_group(request, group_id):

    try:
        group = Group.objects.get(
            id=group_id,
            created_by=request.user
        )

        group.delete()

        return Response({
            "success": True,
            "message": "Group deleted successfully!"
        }, status=status.HTTP_200_OK)

    except Group.DoesNotExist:
        return Response({
            "success": False,
            "message": "Group not found or you are not the creator."
        }, status=status.HTTP_404_NOT_FOUND)
    # Add Group Member API
from django.contrib.auth.models import User


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_group_member(request, group_id):

    try:
        group = Group.objects.get(
            id=group_id,
            created_by=request.user
        )

        username = request.data.get('username')

        if not username:
            return Response({
                "success": False,
                "message": "Username is required."
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({
                "success": False,
                "message": "User does not exist."
            }, status=status.HTTP_404_NOT_FOUND)

        if group.members.filter(id=user.id).exists():
            return Response({
                "success": False,
                "message": "User is already a group member."
            }, status=status.HTTP_400_BAD_REQUEST)

        group.members.add(user)

        return Response({
            "success": True,
            "message": "Member added successfully!",
            "username": user.username,
            "group": group.name
        }, status=status.HTTP_200_OK)

    except Group.DoesNotExist:
        return Response({
            "success": False,
            "message": "Group not found or you are not the creator."
        }, status=status.HTTP_404_NOT_FOUND)