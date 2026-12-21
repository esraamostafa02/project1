
from django.urls import path
from . import views

urlpatterns = [
    # Existing reservation endpoints
    path('', views.reservation_list, name='reservation-list'),

    # Admin reservation endpoints
    path(
        'admin/',
        views.admin_reservation_list,
        name='admin-reservation-list'
    ),
    path(
        'admin/<int:pk>/',
        views.admin_reservation_detail,
        name='admin-reservation-detail'
    ),
    path(
        'admin/<int:pk>/approve/',
        views.approve_reservation,
        name='admin-approve-reservation'
    ),

    # Existing cancellation endpoint
    path(
        '<int:pk>/cancel/',
        views.cancel_reservation,
        name='cancel-reservation'
    ),
]
