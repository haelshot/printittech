"""Django-Ninja schemas for authentication endpoints."""
from ninja import Schema
from typing import Optional
from datetime import datetime


class RegisterSchema(Schema):
    """Schema for user registration."""
    email: str
    password: str
    first_name: str
    last_name: str
    phone_number: str


class LoginSchema(Schema):
    """Schema for user login."""
    email: str
    password: str


class RefreshTokenSchema(Schema):
    """Schema for token refresh."""
    refresh_token: str


class UserSchema(Schema):
    """Schema for user profile data."""
    id: int
    username: str
    email: str
    first_name: str
    last_name: str
    phone_number: str
    user_type: str
    address: str
    city: str
    state: str
    postal_code: str
    country: str
    created_at: datetime


class TokenResponseSchema(Schema):
    """Schema for authentication response with tokens."""
    access_token: str
    refresh_token: str
    user: UserSchema


class PasswordResetRequestSchema(Schema):
    """Schema for password reset request."""
    email: str


class PasswordResetConfirmSchema(Schema):
    """Schema for password reset confirmation with OTP."""
    email: str
    otp: str
    new_password: str


class ChangePasswordSchema(Schema):
    """Schema for changing password (authenticated user)."""
    current_password: str
    new_password: str


class UpdateProfileSchema(Schema):
    """Schema for updating user profile."""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone_number: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    postal_code: Optional[str] = None
    country: Optional[str] = None


class MessageSchema(Schema):
    """Generic message response schema."""
    message: str


class ErrorSchema(Schema):
    """Generic error response schema."""
    error: str
    detail: Optional[str] = None
