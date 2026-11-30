from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token

User = get_user_model()


class AccountsAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="StrongTestPass123!"
        )
        self.token = Token.objects.create(user=self.user)

    def test_register(self):
        response = self.client.post("/api/accounts/register/", {
            "username": "newuser",
            "email": "new@example.com",
            "password": "AnotherStrongPass123!",
            "password2": "AnotherStrongPass123!",
        })
        self.assertEqual(response.status_code, 201)
        self.assertTrue(User.objects.filter(username="newuser").exists())

    def test_login(self):
        response = self.client.post("/api/accounts/login/", {
            "username": "testuser",
            "password": "StrongTestPass123!",
        })
        self.assertEqual(response.status_code, 200)
        self.assertIn("token", response.data)

    def test_profile_requires_authentication(self):
        response = self.client.get("/api/accounts/profile/")
        self.assertEqual(response.status_code, 401)

    def test_profile_authenticated(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
        response = self.client.get("/api/accounts/profile/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["username"], "testuser")

    def test_logout(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {self.token.key}")
        response = self.client.post("/api/accounts/logout/")
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Token.objects.filter(user=self.user).exists())
