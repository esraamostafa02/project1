import datetime
import itertools
import unittest

from django.contrib.auth import get_user_model
from django.db import models
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from . import services

User = get_user_model()
PASSWORD = "StrongPass!2345"
_counter = itertools.count(1)


def make(model, **overrides):
    """Create a model instance, filling required fields with dummy values."""
    kwargs = {}
    for field in model._meta.concrete_fields:
        if field.primary_key or field.name in overrides:
            continue
        if field.has_default() or field.null or getattr(field, "auto_now", False) or getattr(field, "auto_now_add", False):
            continue
        if field.is_relation:
            kwargs[field.name] = make(field.related_model)
        elif isinstance(field, (models.CharField, models.TextField)):
            kwargs[field.name] = field.choices[0][0] if field.choices else f"x{next(_counter)}"
        elif isinstance(field, models.DateTimeField):
            kwargs[field.name] = timezone.now()
        elif isinstance(field, models.DateField):
            kwargs[field.name] = datetime.date.today()
        elif isinstance(field, models.BooleanField):
            kwargs[field.name] = False
        elif isinstance(field, (models.IntegerField, models.DecimalField, models.FloatField)):
            kwargs[field.name] = 1
    kwargs.update(overrides)
    return model.objects.create(**kwargs)


def ids_in(data):
    found = []
    for key in ("results", "current", "history"):
        found += [row["id"] for row in data.get(key, [])]
    return found


@override_settings(ROOT_URLCONF="accounts.urls_for_tests")
class BaseTestCase(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.user = User.objects.create_user(
            username="alice@example.com", email="alice@example.com", password=PASSWORD,
            first_name="Alice", last_name="Reader",
        )
        cls.other = User.objects.create_user(
            username="bob@example.com", email="bob@example.com", password=PASSWORD,
            first_name="Bob", last_name="Other",
        )
        cls.admin = User.objects.create_user(
            username="admin@example.com", email="admin@example.com", password=PASSWORD,
            first_name="Ada", last_name="Admin", is_staff=True,
        )


class RegistrationTests(BaseTestCase):
    def payload(self, **overrides):
        data = {"full_name": "Carol Reader", "email": "carol@example.com",
                "password": PASSWORD, "confirm_password": PASSWORD}
        data.update(overrides)
        return data

    def test_register_creates_regular_user(self):
        response = self.client.post(reverse("auth-register"), self.payload(), format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["role"], "user")
        created = User.objects.get(email="carol@example.com")
        self.assertFalse(created.is_staff)
        self.assertFalse(created.is_superuser)
        self.assertNotIn("password", response.data)

    def test_duplicate_email_rejected_case_insensitive(self):
        response = self.client.post(reverse("auth-register"), self.payload(email="ALICE@example.com"), format="json")
        self.assertEqual(response.status_code, 400)

    def test_password_mismatch_rejected(self):
        response = self.client.post(reverse("auth-register"), self.payload(confirm_password="different"), format="json")
        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.filter(email="carol@example.com").exists())

    def test_weak_password_rejected(self):
        response = self.client.post(
            reverse("auth-register"), self.payload(password="123", confirm_password="123"), format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_invalid_email_rejected(self):
        response = self.client.post(reverse("auth-register"), self.payload(email="not-an-email"), format="json")
        self.assertEqual(response.status_code, 400)

    def test_missing_fields_rejected(self):
        self.assertEqual(self.client.post(reverse("auth-register"), {}, format="json").status_code, 400)


class LoginTests(BaseTestCase):
    def login(self, email, password=PASSWORD, **extra):
        return self.client.post(reverse("auth-login"), {"email": email, "password": password, **extra}, format="json")

    def test_user_login_returns_role_and_redirect(self):
        response = self.login("alice@example.com")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["role"], "user")
        self.assertEqual(response.data["redirect_to"], "/dashboard/")
        self.assertEqual(self.client.get(reverse("auth-me")).status_code, 200)

    def test_admin_login_returns_admin_redirect(self):
        response = self.login("admin@example.com", role="admin")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["role"], "admin")
        self.assertEqual(response.data["redirect_to"], "/admin-dashboard/")

    def test_email_is_case_insensitive(self):
        self.assertEqual(self.login("ALICE@Example.com").status_code, 200)

    def test_wrong_password_rejected(self):
        response = self.login("alice@example.com", password="wrong")
        self.assertEqual(response.status_code, 400)
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_unknown_email_rejected(self):
        self.assertEqual(self.login("nobody@example.com").status_code, 400)

    def test_regular_user_cannot_login_as_admin(self):
        response = self.login("alice@example.com", role="admin")
        self.assertEqual(response.status_code, 400)
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_admin_cannot_login_as_user(self):
        self.assertEqual(self.login("admin@example.com", role="user").status_code, 400)

    def test_logout_ends_session(self):
        self.login("alice@example.com")
        self.assertEqual(self.client.post(reverse("auth-logout")).status_code, 200)
        self.assertIn(self.client.get(reverse("auth-me")).status_code, (401, 403))

    def test_me_requires_login(self):
        self.assertIn(self.client.get(reverse("auth-me")).status_code, (401, 403))


class PermissionTests(BaseTestCase):
    def test_anonymous_cannot_list_users(self):
        self.assertIn(self.client.get(reverse("admin-user-list")).status_code, (401, 403))

    def test_regular_user_gets_403_on_admin_endpoints(self):
        self.client.force_login(self.user)
        self.assertEqual(self.client.get(reverse("admin-user-list")).status_code, 403)
        self.assertEqual(self.client.get(reverse("admin-user-detail", args=[self.other.pk])).status_code, 403)

    def test_admin_lists_borrowers_without_admins(self):
        self.client.force_login(self.admin)
        response = self.client.get(reverse("admin-user-list"))
        self.assertEqual(response.status_code, 200)
        rows = response.data["results"] if isinstance(response.data, dict) else response.data
        emails = {row["email"] for row in rows}
        self.assertEqual(emails, {"alice@example.com", "bob@example.com"})

    def test_admin_can_search_users(self):
        self.client.force_login(self.admin)
        response = self.client.get(reverse("admin-user-list"), {"q": "bob"})
        rows = response.data["results"] if isinstance(response.data, dict) else response.data
        self.assertEqual([row["email"] for row in rows], ["bob@example.com"])

    def test_admin_can_view_user_detail(self):
        self.client.force_login(self.admin)
        response = self.client.get(reverse("admin-user-detail", args=[self.user.pk]))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "alice@example.com")
        self.assertNotIn("password", response.data)

    def test_admin_accounts_are_not_borrowers(self):
        self.client.force_login(self.admin)
        self.assertEqual(self.client.get(reverse("admin-user-detail", args=[self.admin.pk])).status_code, 404)

    def test_unknown_user_is_404(self):
        self.client.force_login(self.admin)
        self.assertEqual(self.client.get(reverse("admin-user-detail", args=[99999])).status_code, 404)

    def test_my_endpoints_require_login(self):
        for name in ("my-reservations", "my-borrowings"):
            self.assertIn(self.client.get(reverse(name)).status_code, (401, 403), name)


Reservation = services.get_model("reservations", "Reservation")
Borrowing = services.get_model("borrowing", "Borrowing")


@unittest.skipUnless(Reservation is not None and services.user_field(Reservation), "Reservation model not found")
class ReservationIsolationTests(BaseTestCase):
    def test_user_sees_only_own_reservations(self):
        owner = services.user_field(Reservation).name
        mine = make(Reservation, **{owner: self.user})
        theirs = make(Reservation, **{owner: self.other})
        self.client.force_login(self.user)
        found = ids_in(self.client.get(reverse("my-reservations")).data)
        self.assertIn(mine.pk, found)
        self.assertNotIn(theirs.pk, found)

    def test_admin_detail_shows_that_users_reservations(self):
        owner = services.user_field(Reservation).name
        mine = make(Reservation, **{owner: self.user})
        self.client.force_login(self.admin)
        data = self.client.get(reverse("admin-user-detail", args=[self.user.pk])).data
        self.assertIn(mine.pk, [row["id"] for row in data["reservations"]])


@unittest.skipUnless(Borrowing is not None and services.user_field(Borrowing), "Borrowing model not found")
class BorrowingIsolationTests(BaseTestCase):
    def test_user_sees_only_own_borrowings(self):
        owner = services.user_field(Borrowing).name
        mine = make(Borrowing, **{owner: self.user})
        theirs = make(Borrowing, **{owner: self.other})
        self.client.force_login(self.user)
        found = ids_in(self.client.get(reverse("my-borrowings")).data)
        self.assertIn(mine.pk, found)
        self.assertNotIn(theirs.pk, found)