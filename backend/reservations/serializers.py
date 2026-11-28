from rest_framework import serializers
from .models import Reservation


class ReservationSerializer(serializers.ModelSerializer):

    book_title = serializers.CharField(
        source='book.title',
        read_only=True
    )

    class Meta:
        model = Reservation
        fields = [
            'id',
            'user',
            'book',
            'book_title',
            'reservation_date',
            'status'
        ]

        read_only_fields = [
            'id',
            'reservation_date',
            'status'
        ]