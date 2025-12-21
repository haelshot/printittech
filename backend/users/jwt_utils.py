"""JWT token generation and validation utilities."""
import jwt
from datetime import datetime, timedelta
from django.conf import settings
from django.contrib.auth import get_user_model

User = get_user_model()


def generate_access_token(user):
    """
    Generate JWT access token for a user.
    Token expires in 1 hour (configurable in settings).
    """
    payload = {
        'user_id': user.id,
        'email': user.email,
        'user_type': user.user_type,
        'exp': datetime.utcnow() + timedelta(seconds=settings.JWT_ACCESS_TOKEN_LIFETIME),
        'iat': datetime.utcnow(),
        'type': 'access'
    }

    token = jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return token


def generate_refresh_token(user):
    """
    Generate JWT refresh token for a user.
    Token expires in 7 days (configurable in settings).
    """
    payload = {
        'user_id': user.id,
        'exp': datetime.utcnow() + timedelta(seconds=settings.JWT_REFRESH_TOKEN_LIFETIME),
        'iat': datetime.utcnow(),
        'type': 'refresh'
    }

    token = jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return token


def decode_token(token):
    """
    Decode and validate a JWT token.
    Returns the decoded payload if valid, raises exception if invalid.
    """
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )
        return payload
    except jwt.ExpiredSignatureError:
        raise Exception('Token has expired')
    except jwt.InvalidTokenError:
        raise Exception('Invalid token')


def get_user_from_token(token):
    """
    Extract and return User object from a valid JWT token.
    Returns None if token is invalid or user doesn't exist.
    """
    try:
        payload = decode_token(token)
        user_id = payload.get('user_id')

        if not user_id:
            return None

        user = User.objects.filter(id=user_id, is_active=True).first()
        return user
    except Exception:
        return None
