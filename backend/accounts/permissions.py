from rest_framework.permissions import BasePermission

from .roles import is_admin


class IsAdminRole(BasePermission):
    """Allow only authenticated admin users (staff / superuser)."""

    message = "Admin access only."

    def has_permission(self, request, view):
        return is_admin(request.user)