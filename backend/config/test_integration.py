from datetime import date, timedelta

from django.contrib.auth import get_user_model
from django.test import Client, TestCase

from books.models import Book
from borrowing.models import Borrowing
from reservations.models import Reservation


class FrontendIntegrationTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.password = "StrongPass!2345"
        cls.user = get_user_model().objects.create_user(
            username="reader", email="reader@example.com", password=cls.password
        )
        cls.admin = get_user_model().objects.create_user(
            username="admin", email="admin@example.com", password=cls.password, is_staff=True
        )
        cls.book = Book.objects.create(
            title="A Book", author="An Author", category="Fiction", total_copies=2, available_copies=2
        )

    def login_with_csrf(self, user):
        client = Client(enforce_csrf_checks=True)
        response = client.get("/pages/shared/login.html")
        self.assertEqual(response.status_code, 200)
        token = client.cookies["csrftoken"].value
        response = client.post(
            "/api/accounts/login/",
            {"email": user.email, "password": self.password},
            content_type="application/json", HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(response.status_code, 200, response.content)
        return client, client.cookies["csrftoken"].value, response.json()

    def test_login_and_page_permissions(self):
        csrf_client = Client(enforce_csrf_checks=True)
        self.assertEqual(csrf_client.post("/api/accounts/login/", {
            "email": self.user.email, "password": self.password
        }, content_type="application/json").status_code, 403)
        client, _, data = self.login_with_csrf(self.user)
        self.assertEqual(data["redirect_to"], "/dashboard/")
        self.assertEqual(client.get("/dashboard/", follow=True).status_code, 200)
        self.assertRedirects(client.get("/pages/admin/dashboard.html"), "/dashboard/", fetch_redirect_response=False)
        admin, _, data = self.login_with_csrf(self.admin)
        self.assertEqual(data["redirect_to"], "/admin-dashboard/")
        for page in ("dashboard.html", "book-management.html", "borrowers-management.html",
                     "borrowing&returning.html", "reservation-management.html", "overdue-books.html"):
            self.assertEqual(admin.get("/pages/admin/" + page).status_code, 200)
        self.assertEqual(client.get("/pages/user/myborrowedbooks.html").status_code, 200)
        self.assertEqual(client.get("/pages/user/myreservationhistory.html").status_code, 200)
        self.assertEqual(client.get("/pages/user/missing.html").status_code, 404)

    def test_borrow_approve_return_and_access_control(self):
        client, token, _ = self.login_with_csrf(self.user)
        payload = {"book": self.book.pk, "user": self.admin.pk, "borrowing_date": str(date.today()),
                   "due_date": str(date.today() + timedelta(days=14))}
        self.assertEqual(client.post("/api/borrowing/", payload, content_type="application/json").status_code, 403)
        response = client.post("/api/borrowing/", payload, content_type="application/json", HTTP_X_CSRFTOKEN=token)
        self.assertEqual(response.status_code, 201, response.content)
        record = Borrowing.objects.get(pk=response.json()["id"])
        self.assertEqual(record.user, self.user)
        self.assertEqual(record.status, "Pending")
        self.assertEqual(client.post(f"/api/borrowing/{record.pk}/approve/", {}, content_type="application/json",
                                     HTTP_X_CSRFTOKEN=token).status_code, 403)
        admin, admin_token, _ = self.login_with_csrf(self.admin)
        for action in ("approve", "return"):
            response = admin.post(f"/api/borrowing/{record.pk}/{action}/", {}, content_type="application/json",
                                  HTTP_X_CSRFTOKEN=admin_token)
            self.assertEqual(response.status_code, 200, response.content)
        record.refresh_from_db()
        self.book.refresh_from_db()
        self.assertEqual(record.status, "Returned")
        self.assertEqual(self.book.available_copies, 2)
        self.assertEqual(client.get("/api/accounts/my/borrowings/").json()["history"][0]["id"], record.pk)

    def test_reservation_and_book_permissions(self):
        self.book.available_copies = 0
        self.book.save()
        client, token, _ = self.login_with_csrf(self.user)
        response = client.post("/api/reservations/", {"book": self.book.pk}, content_type="application/json",
                               HTTP_X_CSRFTOKEN=token)
        self.assertEqual(response.status_code, 201, response.content)
        reservation = Reservation.objects.get(pk=response.json()["id"])
        self.assertEqual(reservation.user, self.user)
        self.assertEqual(client.get("/api/reservations/admin/").status_code, 403)
        self.assertEqual(client.post("/api/books/", {"title": "X"}, content_type="application/json",
                                     HTTP_X_CSRFTOKEN=token).status_code, 403)
        admin, admin_token, _ = self.login_with_csrf(self.admin)
        self.book.available_copies = 1
        self.book.save()
        response = admin.post(f"/api/reservations/admin/{reservation.pk}/approve/", {},
                              content_type="application/json", HTTP_X_CSRFTOKEN=admin_token)
        self.assertEqual(response.status_code, 200, response.content)
        reservation.refresh_from_db()
        self.assertEqual(reservation.status, "Approved")
