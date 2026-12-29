from django.http import Http404
from django.shortcuts import redirect, render
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET

from accounts.roles import is_admin


PAGES = {
    "shared": {"landing.html", "login.html", "register.html"},
    "user": {"home.html", "bookcatalog.html", "bookdetails.html", "borrow.html",
             "myborrowedbooks.html", "myreservationhistory.html"},
    "admin": {
        "dashboard.html", "book-management.html", "borrowers-management.html",
        "borrowing&returning.html", "reservation-management.html", "overdue-books.html",
    },
}


@require_GET
def home(request):
    return redirect("/pages/shared/landing.html")


@require_GET
def admin_dashboard(request):
    return redirect("/pages/admin/dashboard.html")


@require_GET
def user_dashboard(request):
    return redirect("/pages/user/home.html")


@require_GET
@ensure_csrf_cookie
def page(request, section, filename):
    if filename not in PAGES.get(section, set()):
        raise Http404
    if section in {"admin", "user"}:
        if not request.user.is_authenticated:
            return redirect("/pages/shared/login.html")
        if section == "admin" and not is_admin(request.user):
            return redirect("/dashboard/")
    return render(request, f"{section}/{filename}")
