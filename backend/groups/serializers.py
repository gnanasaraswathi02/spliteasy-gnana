from rest_framework import serializers
from .models import Group


class GroupSerializer(serializers.ModelSerializer):

    member_details = serializers.SerializerMethodField()

    def get_member_details(self, obj):
        return [
            {
                "id": member.id,
                "username": member.username
            }
            for member in obj.members.all()
        ]

    class Meta:
        model = Group
        fields = [
            'id',
            'name',
            'description',
            'created_by',
            'members',
            'member_details',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'created_by',
            'created_at',
            'member_details'
        ]