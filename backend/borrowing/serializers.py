from rest_framework import serializers
from .models import Borrowing


class BorrowingSerializer(serializers.ModelSerializer):
    book_title = serializers.CharField(
        source='book.title',
        read_only=True
    )

    class Meta:
        model = Borrowing
        fields = [
            'id',
            'user',
            'book',
            'book_title',
            'borrowing_date',
            'due_date',
            'return_date',
            'status'
        ]
        read_only_fields = ['id', 'status', 'return_date']


class OverdueBorrowingSerializer(serializers.ModelSerializer):
    borrower_name = serializers.SerializerMethodField()
    borrower_email = serializers.EmailField(
        source='user.email',
        read_only=True
    )
    book_title = serializers.CharField(
        source='book.title',
        read_only=True
    )
    days_overdue = serializers.SerializerMethodField()

    class Meta:
        model = Borrowing
        fields = [
            'id',
            'user',
            'borrower_name',
            'borrower_email',
            'book',
            'book_title',
            'borrowing_date',
            'due_date',
            'days_overdue'
        ]

    def get_borrower_name(self, obj):
        full_name = obj.user.get_full_name()
        return full_name or obj.user.email

    def get_days_overdue(self, obj):
        from django.utils import timezone

        today = timezone.localdate()
        return (today - obj.due_date).days