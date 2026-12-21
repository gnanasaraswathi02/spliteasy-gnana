from rest_framework import serializers
from .models import Expense


class ExpenseSerializer(serializers.ModelSerializer):

    class Meta:
        model = Expense

        fields = [
            'id',
            'group',
            'title',
            'amount',
            'paid_by',
            'description',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'paid_by',
            'created_at',
            'updated_at'
        ]