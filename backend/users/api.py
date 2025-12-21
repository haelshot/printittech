"""Authentication API endpoints using Django-Ninja."""
from ninja import Router
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.hashers import make_password
from django.utils import timezone
from datetime import timedelta
from .schemas import (
    RegisterSchema,
    LoginSchema,
    RefreshTokenSchema,
    UserSchema,
    TokenResponseSchema,
    PasswordResetRequestSchema,
    PasswordResetConfirmSchema,
    ChangePasswordSchema,
    UpdateProfileSchema,
    MessageSchema,
    ErrorSchema
)
from .jwt_utils import (
    generate_access_token,
    generate_refresh_token,
    decode_token,
    get_user_from_token
)
from .models import PasswordResetOTP
from core.email_service import EmailService
from .auth import jwt_auth

User = get_user_model()
router = Router()


@router.post("/register", response={200: TokenResponseSchema, 400: ErrorSchema})
def register(request, data: RegisterSchema):
    """
    Register a new user and return authentication tokens.
    Users can use the app immediately after registration.
    """
    # Check if email already exists
    if User.objects.filter(email=data.email).exists():
        return 400, {"error": "Email already registered"}

    # Generate username from email (before @)
    username = data.email.split('@')[0]
    base_username = username

    # Ensure username is unique
    counter = 1
    while User.objects.filter(username=username).exists():
        username = f"{base_username}{counter}"
        counter += 1

    try:
        # Create user
        user = User.objects.create(
            username=username,
            email=data.email,
            first_name=data.first_name,
            last_name=data.last_name,
            phone_number=data.phone_number,
            password=make_password(data.password),
            user_type='customer'  # Default to customer
        )

        # Generate tokens
        access_token = generate_access_token(user)
        refresh_token = generate_refresh_token(user)

        # Return tokens and user data
        return 200, {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user": UserSchema.from_orm(user)
        }
    except Exception as e:
        return 400, {"error": "Registration failed", "detail": str(e)}


@router.post("/login", response={200: TokenResponseSchema, 401: ErrorSchema})
def login(request, data: LoginSchema):
    """
    Authenticate user and return JWT tokens.
    """
    try:
        # Get user by email
        user = User.objects.filter(email=data.email).first()

        if not user:
            return 401, {"error": "Invalid credentials"}

        # Check password
        if not user.check_password(data.password):
            return 401, {"error": "Invalid credentials"}

        # Check if user is active
        if not user.is_active:
            return 401, {"error": "Account is disabled"}

        # Generate tokens
        access_token = generate_access_token(user)
        refresh_token = generate_refresh_token(user)

        return 200, {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "user": UserSchema.from_orm(user)
        }
    except Exception as e:
        return 401, {"error": "Login failed", "detail": str(e)}


@router.post("/refresh", response={200: dict, 400: ErrorSchema})
def refresh_token(request, data: RefreshTokenSchema):
    """
    Refresh access token using refresh token.
    """
    try:
        # Decode and validate refresh token
        payload = decode_token(data.refresh_token)

        # Check if it's a refresh token
        if payload.get('type') != 'refresh':
            return 400, {"error": "Invalid token type"}

        # Get user
        user = get_user_from_token(data.refresh_token)
        if not user:
            return 400, {"error": "Invalid token or user not found"}

        # Generate new access token
        access_token = generate_access_token(user)

        return 200, {
            "access_token": access_token,
            "refresh_token": data.refresh_token  # Return same refresh token
        }
    except Exception as e:
        return 400, {"error": "Token refresh failed", "detail": str(e)}


@router.get("/me", response={200: UserSchema, 401: ErrorSchema}, auth=jwt_auth)
def get_current_user(request):
    """
    Get current authenticated user profile.
    Requires JWT authentication.
    """
    return 200, UserSchema.from_orm(request.auth)


@router.post("/logout", response={200: MessageSchema})
def logout(request):
    """
    Logout endpoint (token removal handled on client side).
    """
    return 200, {"message": "Logged out successfully"}


@router.post("/password-reset-request", response={200: MessageSchema, 400: ErrorSchema})
def password_reset_request(request, data: PasswordResetRequestSchema):
    """
    Request password reset. Sends email with OTP.
    """
    try:
        user = User.objects.filter(email=data.email).first()

        if not user:
            # Don't reveal if email exists or not (security)
            return 200, {
                "message": "If this email is registered, you will receive a password reset OTP"
            }

        # Invalidate any existing OTPs for this user
        PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True)

        # Generate OTP
        otp = EmailService.generate_otp()

        # Create OTP record
        PasswordResetOTP.objects.create(user=user, otp=otp)

        # Send OTP email
        EmailService.send_otp_email(user, otp)

        return 200, {
            "message": "If this email is registered, you will receive a password reset OTP"
        }
    except Exception as e:
        print(f"Password reset request error: {e}")
        return 400, {"error": "Password reset request failed"}


@router.post("/password-reset-confirm", response={200: MessageSchema, 400: ErrorSchema})
def password_reset_confirm(request, data: PasswordResetConfirmSchema):
    """
    Confirm password reset with OTP and set new password.
    """
    try:
        # Find user by email
        user = User.objects.filter(email=data.email).first()

        if not user:
            return 400, {"error": "Invalid email or OTP"}

        # Find valid OTP
        otp_record = PasswordResetOTP.objects.filter(
            user=user,
            otp=data.otp,
            is_used=False
        ).order_by('-created_at').first()

        if not otp_record:
            return 400, {"error": "Invalid or expired OTP"}

        # Check if OTP is expired (10 minutes)
        if not otp_record.is_valid():
            return 400, {"error": "OTP has expired. Please request a new one."}

        # Set new password
        user.password = make_password(data.new_password)
        user.save()

        # Mark OTP as used
        otp_record.is_used = True
        otp_record.save()

        return 200, {"message": "Password reset successful. You can now login with your new password."}
    except Exception as e:
        print(f"Password reset confirm error: {e}")
        return 400, {"error": "Password reset failed"}


@router.post("/change-password", response={200: MessageSchema, 400: ErrorSchema}, auth=jwt_auth)
def change_password(request, data: ChangePasswordSchema):
    """
    Change password for authenticated user.
    Requires current password for verification.
    """
    try:
        user = request.auth

        # Verify current password
        if not user.check_password(data.current_password):
            return 400, {"error": "Current password is incorrect"}

        # Set new password
        user.password = make_password(data.new_password)
        user.save()

        return 200, {"message": "Password changed successfully"}
    except Exception as e:
        return 400, {"error": "Password change failed", "detail": str(e)}


@router.patch("/profile", response={200: UserSchema, 400: ErrorSchema}, auth=jwt_auth)
def update_profile(request, data: UpdateProfileSchema):
    """
    Update authenticated user's profile.
    Only updates provided fields.
    """
    try:
        user = request.auth

        # Update only provided fields (non-None values)
        update_data = data.dict(exclude_unset=True)

        for field, value in update_data.items():
            setattr(user, field, value)

        user.save()

        return 200, UserSchema.from_orm(user)
    except Exception as e:
        return 400, {"error": "Profile update failed", "detail": str(e)}


@router.get("/admin/customers", response={200: list, 400: ErrorSchema}, auth=jwt_auth)
def list_customers(request):
    """
    Get all customers (admin only).
    Requires JWT authentication and admin privileges.
    """
    try:
        user = request.auth

        # Check if user is admin
        if user.user_type != 'admin':
            return 400, {"error": "Access denied. Admin privileges required."}

        # Get all customers (non-admin users)
        customers = User.objects.filter(user_type='customer').order_by('-created_at')

        return 200, [
            {
                "id": customer.id,
                "email": customer.email,
                "first_name": customer.first_name,
                "last_name": customer.last_name,
                "phone_number": customer.phone_number,
                "created_at": customer.created_at,
                "order_count": customer.orders.count()
            }
            for customer in customers
        ]
    except Exception as e:
        return 400, {"error": "Failed to fetch customers", "detail": str(e)}
