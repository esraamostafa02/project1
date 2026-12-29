
from django.db import models
from django.conf import settings


class Borrowing(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE
    )

    book = models.ForeignKey(
        "books.Book",
        on_delete=models.CASCADE
    )

    borrowing_date = models.DateField()
    due_date = models.DateField()
    return_date = models.DateField(null=True, blank=True)

    status = models.CharField(
        max_length=20,
        default="Borrowed"
    )

    def __str__(self):
        return f"{self.user} - {self.book}"
