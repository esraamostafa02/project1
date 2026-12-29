from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services


class MyReservationsView(APIView):
    """GET /my/reservations/ - always filtered by the logged-in user."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = services.records_for(request.user, "reservations")
        return Response({"results": services.serialize(queryset) if queryset is not None else []})


class MyBorrowingsView(APIView):
    """GET /my/borrowings/ - current and past borrowings of the logged-in user only."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = services.records_for(request.user, "borrowings")
        return Response(services.split_borrowings(queryset))