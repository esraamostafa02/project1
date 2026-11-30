from django.conf import settings

DEFAULT_REDIRECTS = {"admin": "/admin-dashboard/", "user": "/dashboard/"}


def is_admin(user):
    """Admin role = staff or superuser. Everyone else is a regular user."""
    return bool(user and user.is_authenticated and (user.is_staff or user.is_superuser))


def role_of(user):
    return "admin" if is_admin(user) else "user"


def redirect_for(user):
    """Where the frontend should send the user after login.

    Override in settings.py with: ACCOUNTS_REDIRECTS = {"admin": "/...", "user": "/..."}
    """
    redirects = {**DEFAULT_REDIRECTS, **getattr(settings, "ACCOUNTS_REDIRECTS", {})}
    return redirects[role_of(user)]