from django.urls import path
from . import views

urlpatterns = [
    path('', views.borrowing_list, name='borrowing-list'),

    path(
        'admin/overdue/',
        views.overdue_borrowing_list,
        name='admin-overdue-borrowings'
    ),

    path('<int:pk>/return/', views.return_book, name='return-book'),
    path('<int:pk>/approve/', views.approve_borrowing_request, name='approve-borrowing'),
    path('<int:pk>/cancel/', views.cancel_borrowing_request, name='cancel-borrowing'),
]
