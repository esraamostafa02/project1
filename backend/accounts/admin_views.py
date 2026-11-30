from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import generics
from rest_framework.response import Response

from . import services
from .permissions import IsAdminRole
from .serializers import UserSerializer

User = get_user_model()


def borrowers():
    """Registered library users (admin accounts are not borrowers)."""
    return User.objects.filter(is_staff=False, is_superuser=False)


class UserListView(generics.ListAPIView):
    """GET /users/?q=<name or email>  (admin only)"""

    serializer_class = UserSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        queryset = borrowers()
        query = self.request.query_params.get("q", "").strip()
        if query:
            queryset = queryset.filter(
                Q(first_name__icontains=query) | Q(last_name__icontains=query) | Q(email__icontains=query)
            )
        return queryset.order_by("first_name", "last_name", "email")


class UserDetailView(generics.RetrieveAPIView):
    """GET /users/<id>/  (admin only) - user info plus their reservations and borrowings."""

    serializer_class = UserSerializer
    permission_classes = [IsAdminRole]

    def get_queryset(self):
        return borrowers()

    def retrieve(self, request, *args, **kwargs):
        user = self.get_object()
        reservations = services.records_for(user, "reservations")
        borrowings = services.records_for(user, "borrowings")
        return Response(
            {
                **UserSerializer(user).data,
                "reservations": services.serialize(reservations) if reservations is not None else [],
                "borrowings": services.split_borrowings(borrowings),
            }
        )