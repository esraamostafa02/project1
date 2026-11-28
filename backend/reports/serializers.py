from rest_framework import serializers


class LibraryReportSerializer(serializers.Serializer):
    total_books = serializers.IntegerField()
    total_borrowings = serializers.IntegerField()
    active_borrowings = serializers.IntegerField()
    returned_borrowings = serializers.IntegerField()
    total_reservations = serializers.IntegerField()
    pending_reservations = serializers.IntegerField()
    cancelled_reservations = serializers.IntegerField()