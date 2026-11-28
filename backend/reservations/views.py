
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model

from books.models import Book
from .models import Reservation
from .serializers import ReservationSerializer
from .services import create_reservation


@api_view(['GET', 'POST'])
def reservation_list(request):

    if request.method == 'GET':
        reservations = Reservation.objects.all()
        serializer = ReservationSerializer(reservations, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = ReservationSerializer(data=request.data)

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
def cancel_reservation(request, pk):

    try:
        reservation = Reservation.objects.get(id=pk)

        if reservation.status != "Pending":
            return Response(
                {"error": "Only pending reservations can be cancelled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        reservation.status = "Cancelled"
        reservation.save(update_fields=['status'])

        return Response(
            ReservationSerializer(reservation).data,
            status=status.HTTP_200_OK
        )

    except Reservation.DoesNotExist:
        return Response(
            {"error": "Reservation not found"},
            status=status.HTTP_404_NOT_FOUND
        )
