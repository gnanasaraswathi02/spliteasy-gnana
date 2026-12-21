from django.db import models
from django.contrib.auth.models import User
from groups.models import Group


class Balance(models.Model):

    group = models.ForeignKey(
        Group,
        on_delete=models.CASCADE,
        related_name='balances'
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='balances'
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - {self.group.name} - {self.amount}"