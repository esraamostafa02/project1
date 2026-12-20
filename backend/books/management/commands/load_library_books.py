from django.core.management import BaseCommand, CommandError, call_command
from django.db import transaction

from books.models import Book


class Command(BaseCommand):
    help = "Load the shared book catalog into an empty books table."

    def handle(self, *args, **options):
        with transaction.atomic():
            if Book.objects.exists():
                raise CommandError("Books already exist. Import stopped without changing them.")
            call_command("loaddata", "library_books", verbosity=options["verbosity"], stdout=self.stdout)
