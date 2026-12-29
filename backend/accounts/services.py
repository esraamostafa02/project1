"""Read-only helpers for data owned by other members (borrowing / reservations apps).

Model fields are discovered at runtime, so nothing in the other apps is modified
and small naming differences (user / book field names) do not break this code.
"""
from django.apps import apps
from django.contrib.auth import get_user_model
from rest_framework import serializers

SOURCES = {
    "reservations": ("reservations", "Reservation"),
    "borrowings": ("borrowing", "Borrowing"),
}


def get_model(app_label, model_name):
    try:
        return apps.get_model(app_label, model_name)
    except LookupError:
        return None


def _foreign_keys(model):
    return [f for f in model._meta.concrete_fields if f.is_relation and f.many_to_one]


def user_field(model):
    User = get_user_model()
    for field in _foreign_keys(model):
        if field.related_model is User:
            return field
    return None


def book_field(model):
    for field in _foreign_keys(model):
        if field.related_model._meta.model_name == "book":
            return field
    return None


def _serializer_for(model):
    book = book_field(model)

    def get_book_title(self, obj):
        return str(getattr(obj, book.name)) if book else None

    meta = type("Meta", (), {"model": model, "fields": "__all__"})
    return type(
        f"{model.__name__}ApiSerializer",
        (serializers.ModelSerializer,),
        {"book_title": serializers.SerializerMethodField(), "get_book_title": get_book_title, "Meta": meta},
    )


def serialize(queryset):
    return _serializer_for(queryset.model)(queryset, many=True).data


def records_for(user, key):
    """Queryset of this user's reservations/borrowings, or None if that app/model is unavailable."""
    app_label, model_name = SOURCES[key]
    model = get_model(app_label, model_name)
    if model is None:
        return None
    owner = user_field(model)
    if owner is None:
        return None
    queryset = model.objects.filter(**{owner.name: user})
    book = book_field(model)
    if book:
        queryset = queryset.select_related(book.name)
    return queryset.order_by("-pk")


def split_borrowings(queryset):
    """Current vs returned borrowings (uses return_date when the model has it)."""
    if queryset is None:
        return {"current": [], "history": []}
    names = {f.name for f in queryset.model._meta.concrete_fields}
    if "return_date" not in names:
        return {"results": serialize(queryset)}
    return {
        "current": serialize(queryset.filter(return_date__isnull=True)),
        "history": serialize(queryset.filter(return_date__isnull=False)),
    }