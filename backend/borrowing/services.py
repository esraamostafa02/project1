
from django.db import transaction
from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model
from django.utils import timezone

from books.models import Book
from .models import Borrowing


@transaction.atomic
def create_borrowing(user_id, book_id, borrowing_date, due_date):

    # Check if the user exists
    User = get_user_model()
    user = User.objects.get(id=user_id)

    # Get the book
    book = Book.objects.select_for_update().get(id=book_id)

    # Check available copies
    if book.available_copies <= 0:
        raise ValidationError("No available copies of this book.")

    # Check dates
    if due_date < borrowing_date:
        raise ValidationError("Due date cannot be before borrowing date.")

    # Create borrowing record
    borrowing = Borrowing.objects.create(
        user=user,
        book=book,
        borrowing_date=borrowing_date,
        due_date=due_date
    )

    # Decrease available copies
    book.available_copies -= 1
    book.save(update_fields=['available_copies'])

    return borrowing


@transaction.atomic
def return_borrowing(borrowing_id):

    borrowing = Borrowing.objects.select_for_update().get(
        id=borrowing_id
    )

    # Prevent returning the same book twice
    if borrowing.status == "Returned":
        raise ValidationError("This book has already been returned.")

    book = Book.objects.select_for_update().get(
        id=borrowing.book_id
    )

    # Prevent available copies from exceeding total copies
    if book.available_copies >= book.total_copies:
        raise ValidationError(
            "Available copies cannot exceed total copies."
        )

    borrowing.status = "Returned"
    borrowing.return_date = timezone.localdate()
    borrowing.save(update_fields=['status', 'return_date'])

    book.available_copies += 1
    book.save(update_fields=['available_copies'])

    return borrowing
