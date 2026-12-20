from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status

from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.db.models import Q

from accounts.permissions import IsAdminRole
from accounts.roles import is_admin
from rest_framework.permissions import IsAuthenticated
from books.models import Book
from .models import Borrowing
from .serializers import (
    BorrowingSerializer,
    OverdueBorrowingSerializer
)
from .services import (
    create_borrowing,
    return_borrowing,
    approve_borrowing,
    cancel_borrowing
)


@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def borrowing_list(request):

    if request.method == 'GET':
        borrowings = Borrowing.objects.all() if is_admin(request.user) else Borrowing.objects.filter(user=request.user)
        serializer = BorrowingSerializer(borrowings, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        data = request.data.copy()
        if not is_admin(request.user):
            data['user'] = request.user.pk
        serializer = BorrowingSerializer(data=data)

        if serializer.is_valid():
            try:
                borrowing = create_borrowing(
                    user_id=serializer.validated_data['user'].id,
                    book_id=serializer.validated_data['book'].id,
                    borrowing_date=serializer.validated_data['borrowing_date'],
                    due_date=serializer.validated_data['due_date']
                )

                return Response(
                    BorrowingSerializer(borrowing).data,
                    status=status.HTTP_201_CREATED
                )

            except (
                ValidationError,
                get_user_model().DoesNotExist,
                Book.DoesNotExist
            ) as error:
                return Response(
                    {"error": str(error)},
                    status=status.HTTP_400_BAD_REQUEST
                )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
@permission_classes([IsAdminRole])
def return_book(request, pk):

    if not request.user.is_authenticated:
        return Response(
            {"error": "Authentication required."},
            status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        borrowing = return_borrowing(pk)

        return Response(
            BorrowingSerializer(borrowing).data,
            status=status.HTTP_200_OK
        )

    except Borrowing.DoesNotExist:
        return Response(
            {"error": "Borrowing record not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    except ValidationError as error:
        return Response(
            {"error": str(error)},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
@permission_classes([IsAdminRole])
def approve_borrowing_request(request, pk):
    try:
        return Response(BorrowingSerializer(approve_borrowing(pk)).data)
    except Borrowing.DoesNotExist:
        return Response({"error": "Borrowing not found."}, status=status.HTTP_404_NOT_FOUND)
    except ValidationError as error:
        return Response({"error": str(error)}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_borrowing_request(request, pk):

    if not request.user.is_authenticated:
        return Response(
            {"error": "Authentication required."},
            status=status.HTTP_401_UNAUTHORIZED
        )

    try:
        borrowing = cancel_borrowing(pk, request.user)

        return Response(
            BorrowingSerializer(borrowing).data,
            status=status.HTTP_200_OK
        )

    except Borrowing.DoesNotExist:
        return Response(
            {"error": "Borrowing request not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    except ValidationError as error:
        return Response(
            {"error": str(error)},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['GET'])
@permission_classes([IsAdminRole])
def overdue_borrowing_list(request):

    today = timezone.localdate()

    borrowings = Borrowing.objects.select_related(
        'user', 'book'
    ).filter(
        status="Borrowed",
        due_date__lt=today,
        return_date__isnull=True
    )

    query = request.query_params.get('q', '').strip()

    if query:
        search_filter = (
            Q(user__first_name__icontains=query) |
            Q(user__last_name__icontains=query) |
            Q(user__email__icontains=query) |
            Q(book__title__icontains=query)
        )

        if query.isdigit():
            search_filter |= Q(id=int(query))

        borrowings = borrowings.filter(search_filter)

    serializer = OverdueBorrowingSerializer(
        borrowings.order_by('due_date'),
        many=True
    )

    return Response(serializer.data)
