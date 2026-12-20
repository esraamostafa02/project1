from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from .roles import role_of

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Safe public representation of a user (never exposes the password hash)."""

    full_name = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ("id", "full_name", "email", "role", "date_joined", "is_active")
        read_only_fields = fields

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.get_username()

    def get_role(self, obj):
        return role_of(obj)


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150, min_length=2)
    email = serializers.EmailField(max_length=150)
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    confirm_password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_full_name(self, value):
        value = " ".join(value.split())
        if len(value) < 2:
            raise serializers.ValidationError("Please enter your full name.")
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "The two passwords do not match."})
        try:
            validate_password(attrs["password"])
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)})
        return attrs

    def create(self, validated_data):
        first, _, last = validated_data["full_name"].partition(" ")
        # Registered accounts are always regular users, never staff/admin.
        return User.objects.create_user(
            username=validated_data["email"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=first,
            last_name=last,
            is_staff=False,
            is_superuser=False,
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)
    role = serializers.ChoiceField(choices=["admin", "user"], required=False)

    def validate(self, attrs):
        invalid = serializers.ValidationError({"detail": "Invalid email or password."})
        account = User.objects.filter(email__iexact=attrs["email"].strip()).first()
        if account is None:
            raise invalid
        user = authenticate(
            request=self.context.get("request"), username=account.get_username(), password=attrs["password"]
        )
        if user is None:
            raise invalid
        wanted = attrs.get("role")
        if wanted and role_of(user) != wanted:
            raise serializers.ValidationError({"detail": f"This account cannot log in as {wanted}."})
        attrs["user"] = user
        return attrs
