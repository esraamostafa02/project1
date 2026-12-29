from books.models import Book
from borrowing.models import Borrowing
from reservations.models import Reservation


def generate_library_report():

    return {
        "total_books": Book.objects.count(),

        "total_borrowings": Borrowing.objects.count(),

        "active_borrowings": Borrowing.objects.filter(
            status="Borrowed"
        ).count(),

        "returned_borrowings": Borrowing.objects.filter(
            status="Returned"
        ).count(),

        "total_reservations": Reservation.objects.count(),

        "pending_reservations": Reservation.objects.filter(
            status="Pending"
        ).count(),

        "cancelled_reservations": Reservation.objects.filter(
            status="Cancelled"
        ).count(),
    }