from rest_framework import serializers
from .models import Balance


class BalanceSerializer(serializers.ModelSerializer):

    class Meta:
        model = Balance

        fields = [
            'id',
            'group',
            'user',
            'amount',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'group',
            'user',
            'amount',
            'updated_at'
        ]