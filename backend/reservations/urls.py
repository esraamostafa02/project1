from django.urls import path
from . import views

urlpatterns = [
    path('', views.reservation_list, name='reservation-list'),
    path('<int:pk>/cancel/', views.cancel_reservation, name='cancel-reservation'),
]