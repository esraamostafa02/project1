from io import StringIO

from django.core.management import call_command, CommandError
from django.test import TestCase

from .models import Book


class LibraryFixtureTests(TestCase):
    def test_loads_catalog_into_empty_database(self):
        call_command("load_library_books", stdout=StringIO())
        self.assertEqual(Book.objects.count(), 50)
        for book in Book.objects.all():
            self.assertLessEqual(book.available_copies, book.total_copies)

    def test_preserves_existing_books(self):
        book = Book.objects.create(title="Existing", author="Author", category="Fiction")
        with self.assertRaises(CommandError):
            call_command("load_library_books", stdout=StringIO())
        self.assertEqual(Book.objects.count(), 1)
        self.assertTrue(Book.objects.filter(pk=book.pk, title="Existing").exists())
