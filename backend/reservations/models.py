
from django.db import models
from django.conf import settings


class Reservation(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    book = models.ForeignKey(
        "books.Book",
        on_delete=models.CASCADE
    )

    reservation_date = models.DateField(auto_now_add=True)

    status = models.CharField(
        max_length=20,
        default="Pending"
    )

    def __str__(self):
        return f"{self.user} - {self.book}"
