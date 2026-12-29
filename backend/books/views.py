
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from accounts.roles import is_admin
from rest_framework.response import Response
from rest_framework import status

from .models import Book
from .serializers import BookSerializer


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def book_list(request):
    if request.method == 'POST' and not is_admin(request.user):
        return Response({"error": "Admin access only."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        books = Book.objects.all()
        serializer = BookSerializer(books, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        serializer = BookSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([AllowAny])
def book_detail(request, pk):
    if request.method != 'GET' and not is_admin(request.user):
        return Response({"error": "Admin access only."}, status=status.HTTP_403_FORBIDDEN)

    try:
        book = Book.objects.get(pk=pk)
    except Book.DoesNotExist:
        return Response(
            {"error": "Book not found"},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        serializer = BookSerializer(book)
        return Response(serializer.data)

    elif request.method == 'PUT':
        serializer = BookSerializer(book, data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    elif request.method == 'DELETE':
        book.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
