from decimal import Decimal

from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from groups.models import Group
from expenses.models import Expense


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def calculate_balances(request, group_id):

    group = get_object_or_404(Group, id=group_id)

    # Check whether the logged-in user belongs to this group
    if not group.members.filter(id=request.user.id).exists():
        return Response(
            {"error": "You are not a member of this group."},
            status=403
        )

    members = list(group.members.all().order_by('id'))

    if not members:
        return Response(
            {"error": "This group has no members."},
            status=400
        )

    expenses = Expense.objects.filter(group=group)

    total_expense = sum(
        (expense.amount for expense in expenses),
        Decimal('0.00')
    )

    # Calculate each member's equal share in paise
    total_paise = int(total_expense * 100)
    base_share, remainder = divmod(total_paise, len(members))

    balances = []

    for index, member in enumerate(members):

        paid = sum(
            (expense.amount for expense in expenses
             if expense.paid_by_id == member.id),
            Decimal('0.00')
        )

        share_paise = base_share + (1 if index < remainder else 0)
        share = Decimal(share_paise) / 100

        net_balance = paid - share

        balances.append({
            "user_id": member.id,
            "username": member.username,
            "total_paid": str(paid),
            "share": str(share),
            "net_balance": str(net_balance)
        })

    return Response({
        "group": group.name,
        "total_expense": str(total_expense),
        "balances": balances
    })