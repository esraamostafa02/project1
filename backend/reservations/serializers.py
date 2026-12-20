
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


class AdminReservationSerializer(serializers.ModelSerializer):

    borrower_name = serializers.SerializerMethodField()
    borrower_email = serializers.EmailField(
        source='user.email',
        read_only=True
    )
    book_title = serializers.CharField(
        source='book.title',
        read_only=True
    )

    class Meta:
        model = Reservation
        fields = [
            'id',
            'user',
            'borrower_name',
            'borrower_email',
            'book',
            'book_title',
            'reservation_date',
            'status'
        ]

    def get_borrower_name(self, obj):
        full_name = obj.user.get_full_name()
        return full_name or obj.user.email
