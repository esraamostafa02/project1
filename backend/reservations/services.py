
from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model

from books.models import Book
from .models import Reservation


def create_reservation(user_id, book_id):

    User = get_user_model()
    user = User.objects.get(id=user_id)

    book = Book.objects.get(id=book_id)

    if book.available_copies > 0:
        raise ValidationError(
            "This book is currently available. You can borrow it directly."
        )

    # Prevent duplicate pending reservations
    existing_reservation = Reservation.objects.filter(
        user=user,
        book=book,
        status="Pending"
    ).exists()

    if existing_reservation:
        raise ValidationError(
            "You already have a pending reservation for this book."
        )

    # Create reservation
    reservation = Reservation.objects.create(
        user=user,
        book=book
    )

    return reservation
