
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
