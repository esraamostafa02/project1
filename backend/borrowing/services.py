
from django.db import transaction
from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model
from django.utils import timezone

from books.models import Book
from .models import Borrowing


@transaction.atomic
def create_borrowing(user_id, book_id, borrowing_date, due_date):
    User = get_user_model()
    user = User.objects.get(id=user_id)
    book = Book.objects.select_for_update().get(id=book_id)

    if book.available_copies <= 0:
        raise ValidationError("No available copies of this book.")

    if due_date < borrowing_date:
        raise ValidationError("Due date cannot be before borrowing date.")

    borrowing = Borrowing.objects.create(
        user=user,
        book=book,
        borrowing_date=borrowing_date,
        due_date=due_date,
        status="Pending"
    )

    book.available_copies -= 1
    book.save(update_fields=['available_copies'])

    return borrowing


@transaction.atomic
def approve_borrowing(borrowing_id):
    borrowing = Borrowing.objects.select_for_update().get(id=borrowing_id)

    if borrowing.status != "Pending":
        raise ValidationError(
            "Only pending borrowing requests can be approved."
        )

    borrowing.status = "Borrowed"
    borrowing.save(update_fields=['status'])

    return borrowing


@transaction.atomic
def return_borrowing(borrowing_id):
    borrowing = Borrowing.objects.select_for_update().get(id=borrowing_id)

    if borrowing.status != "Borrowed":
        raise ValidationError(
            "Only borrowed books can be returned."
        )

    book = Book.objects.select_for_update().get(id=borrowing.book_id)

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


@transaction.atomic
def cancel_borrowing(borrowing_id, user):
    borrowing = Borrowing.objects.select_for_update().get(
        id=borrowing_id,
        user=user
    )

    if borrowing.status != "Pending":
        raise ValidationError(
            "Only pending borrowing requests can be cancelled."
        )

    book = Book.objects.select_for_update().get(id=borrowing.book_id)

    if book.available_copies >= book.total_copies:
        raise ValidationError(
            "Available copies cannot exceed total copies."
        )

    borrowing.status = "Cancelled"
    borrowing.save(update_fields=['status'])

    book.available_copies += 1
    book.save(update_fields=['available_copies'])

    return borrowing
