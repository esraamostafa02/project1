from django.urls import path

from .admin_views import UserDetailView, UserListView
from .user_views import MyBorrowingsView, MyReservationsView
from .views import LoginView, LogoutView, MeView, RegisterView

urlpatterns = [
    # Authentication
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("me/", MeView.as_view(), name="auth-me"),
    # Admin: user management
    path("users/", UserListView.as_view(), name="admin-user-list"),
    path("users/<int:pk>/", UserDetailView.as_view(), name="admin-user-detail"),
    # Logged-in user: own data only
    path("my/reservations/", MyReservationsView.as_view(), name="my-reservations"),
    path("my/borrowings/", MyBorrowingsView.as_view(), name="my-borrowings"),
]