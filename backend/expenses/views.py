from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import Expense
from .serializers import ExpenseSerializer
from groups.models import Group


# Create Expense API
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_expense(request):

    group_id = request.data.get('group')

    try:
        group = Group.objects.get(
            id=group_id,
            members=request.user
        )
    except Group.DoesNotExist:
        return Response({
            "success": False,
            "message": "Group not found or you are not a member."
        }, status=status.HTTP_404_NOT_FOUND)

    serializer = ExpenseSerializer(data=request.data)

    if serializer.is_valid():
        expense = serializer.save(
            paid_by=request.user,
            group=group
        )

        return Response({
            "success": True,
            "message": "Expense created successfully!",
            "expense": ExpenseSerializer(expense).data
        }, status=status.HTTP_201_CREATED)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# Get All Expenses API
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_expenses(request):

    expenses = Expense.objects.filter(
        group__members=request.user
    ).distinct()

    serializer = ExpenseSerializer(expenses, many=True)

    return Response({
        "success": True,
        "count": expenses.count(),
        "expenses": serializer.data
    }, status=status.HTTP_200_OK)


# Get Single Expense API
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_expense_details(request, expense_id):

    try:
        expense = Expense.objects.get(
            id=expense_id,
            group__members=request.user
        )

        serializer = ExpenseSerializer(expense)

        return Response({
            "success": True,
            "expense": serializer.data
        }, status=status.HTTP_200_OK)

    except Expense.DoesNotExist:
        return Response({
            "success": False,
            "message": "Expense not found."
        }, status=status.HTTP_404_NOT_FOUND)


# Update Expense API
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_expense(request, expense_id):

    try:
        expense = Expense.objects.get(
            id=expense_id,
            group__members=request.user
        )

        serializer = ExpenseSerializer(
            expense,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save(
                paid_by=expense.paid_by,
                group=expense.group
            )

            return Response({
                "success": True,
                "message": "Expense updated successfully!",
                "expense": serializer.data
            }, status=status.HTTP_200_OK)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    except Expense.DoesNotExist:
        return Response({
            "success": False,
            "message": "Expense not found."
        }, status=status.HTTP_404_NOT_FOUND)


# Delete Expense API
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_expense(request, expense_id):

    try:
        expense = Expense.objects.get(
            id=expense_id,
            group__members=request.user
        )

        expense.delete()

        return Response({
            "success": True,
            "message": "Expense deleted successfully!"
        }, status=status.HTTP_200_OK)

    except Expense.DoesNotExist:
        return Response({
            "success": False,
            "message": "Expense not found."
        }, status=status.HTTP_404_NOT_FOUND)