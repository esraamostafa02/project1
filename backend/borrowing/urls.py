from django.urls import path
from . import views

urlpatterns = [
    path('', views.borrowing_list, name='borrowing-list'),
    path('<int:pk>/return/', views.return_book, name='return-book'),
    path('<int:pk>/cancel/', views.cancel_borrowing_request, name='cancel-borrowing'),
]