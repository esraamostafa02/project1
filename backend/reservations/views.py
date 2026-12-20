
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status

from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Q

from accounts.permissions import IsAdminRole
from accounts.roles import is_admin
from rest_framework.permissions import IsAuthenticated
from books.models import Book

from .models import Reservation
from .serializers import (
    ReservationSerializer,
    AdminReservationSerializer
)
from .services import create_reservation


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def reservation_list(request):

    if request.method == 'GET':
        reservations = Reservation.objects.all() if is_admin(request.user) else Reservation.objects.filter(user=request.user)
        serializer = ReservationSerializer(reservations, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        data = request.data.copy()
        if not is_admin(request.user):
            data['user'] = request.user.pk
        serializer = ReservationSerializer(data=data)

        if serializer.is_valid():
            try:
                reservation = create_reservation(
                    user_id=serializer.validated_data['user'].id,
                    book_id=serializer.validated_data['book'].id
                )

                return Response(
                    ReservationSerializer(reservation).data,
                    status=status.HTTP_201_CREATED
                )

            except (
                ValidationError,
                get_user_model().DoesNotExist,
                Book.DoesNotExist
            ) as error:
                return Response(
                    {"error": str(error)},
                    status=status.HTTP_400_BAD_REQUEST
                )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_reservation(request, pk):

    try:
        reservation = Reservation.objects.get(id=pk, user=request.user)

        if reservation.status != Reservation.Status.PENDING:
            return Response(
                {"error": "Only pending reservations can be cancelled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Note: Cancelled is not currently an allowed status.
        return Response(
            {"error": "Reservation cancellation is not supported in Phase 2."},
            status=status.HTTP_400_BAD_REQUEST
        )

    except Reservation.DoesNotExist:
        return Response(
            {"error": "Reservation not found."},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_reservation_list(request):

    reservations = Reservation.objects.select_related(
        'user', 'book'
    ).all()

    # Search by reservation ID, borrower, or book title
    query = request.query_params.get('q', '').strip()

    if query:
        search_filter = (
            Q(user__first_name__icontains=query) |
            Q(user__last_name__icontains=query) |
            Q(user__email__icontains=query) |
            Q(book__title__icontains=query)
        )

        if query.isdigit():
            search_filter |= Q(id=int(query))

        reservations = reservations.filter(search_filter)

    # Filter by status
    reservation_status = request.query_params.get('status')

    if reservation_status:
        if reservation_status not in Reservation.Status.values:
            return Response(
                {"error": "Invalid reservation status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        reservations = reservations.filter(status=reservation_status)

    # Filter by reservation date
    reservation_date = request.query_params.get('date')

    if reservation_date:
        reservations = reservations.filter(
            reservation_date=reservation_date
        )

    serializer = AdminReservationSerializer(
        reservations.order_by('-reservation_date', '-id'),
        many=True
    )

    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_reservation_detail(request, pk):

    try:
        reservation = Reservation.objects.select_related(
            'user', 'book'
        ).get(id=pk)

        serializer = AdminReservationSerializer(reservation)

        return Response(serializer.data)

    except Reservation.DoesNotExist:
        return Response(
            {"error": "Reservation not found."},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAdminRole])
@transaction.atomic
def approve_reservation(request, pk):

    try:
        reservation = Reservation.objects.select_for_update().get(
            id=pk
        )

        if reservation.status != Reservation.Status.PENDING:
            return Response(
                {"error": "Only pending reservations can be approved."},
                status=status.HTTP_400_BAD_REQUEST
            )

        book = Book.objects.select_for_update().get(
            id=reservation.book_id
        )

        if book.available_copies <= 0:
            return Response(
                {"error": "No available copies of this book."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Allocate one copy to this reservation
        book.available_copies -= 1
        book.save(update_fields=['available_copies'])

        reservation.status = Reservation.Status.APPROVED
        reservation.save(update_fields=['status'])

        serializer = AdminReservationSerializer(reservation)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    except Reservation.DoesNotExist:
        return Response(
            {"error": "Reservation not found."},
            status=status.HTTP_404_NOT_FOUND
        )
