"""URLconf used only by accounts/tests.py, so the tests do not depend on config/urls.py."""
from django.urls import include, path

urlpatterns = [path("", include("accounts.urls"))]