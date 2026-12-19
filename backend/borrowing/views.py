from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from django.core.exceptions import ValidationError
from django.contrib.auth import get_user_model

from books.models import Book
from .models import Borrowing
from .serializers import BorrowingSerializer
from .services import (
    create_borrowing,
    return_borrowing,
    cancel_borrowing
)


@api_view(['GET', 'POST'])
def borrowing_list(request):

    if request.method == 'GET':
        borrowings = Borrowing.objects.all()
        serializer = BorrowingSerializer(borrowings, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        serializer = BorrowingSerializer(data=request.data)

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