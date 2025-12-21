"""Authentication decorators and utilities for Django-Ninja."""
from functools import wraps
from ninja.security import HttpBearer
from django.http import JsonResponse
from .jwt_utils import get_user_from_token


class JWTAuth(HttpBearer):
    """JWT authentication class for Django-Ninja."""

    def authenticate(self, request, token):
        """
        Authenticate request using JWT token from Authorization header.
        Returns user if token is valid, None otherwise.
        """
        user = get_user_from_token(token)
        if user:
            request.user = user
            return user
        return None


# Create a global instance to use in endpoints
jwt_auth = JWTAuth()


def jwt_required(func):
    """
    Decorator to require JWT authentication for a function.
    Injects the authenticated user into the request.
    """
    @wraps(func)
    def wrapper(request, *args, **kwargs):
        auth_header = request.headers.get('Authorization', '')

        if not auth_header.startswith('Bearer '):
            return JsonResponse(
                {'error': 'Missing or invalid authorization header'},
                status=401
            )

        token = auth_header.replace('Bearer ', '')
        user = get_user_from_token(token)

        if not user:
            return JsonResponse(
                {'error': 'Invalid or expired token'},
                status=401
            )

        request.user = user
        return func(request, *args, **kwargs)

    return wrapper


def admin_required(func):
    """
    Decorator to require admin privileges.
    Must be used together with jwt_required.
    """
    @wraps(func)
    def wrapper(request, *args, **kwargs):
        if not hasattr(request, 'user'):
            return JsonResponse(
                {'error': 'Authentication required'},
                status=401
            )

        if request.user.user_type != 'admin':
            return JsonResponse(
                {'error': 'Admin privileges required'},
                status=403
            )

        return func(request, *args, **kwargs)

    return wrapper


def get_current_user(request):
    """
    Extract current user from request.
    Returns User object if authenticated, None otherwise.
    """
    auth_header = request.headers.get('Authorization', '')

    if not auth_header.startswith('Bearer '):
        return None

    token = auth_header.replace('Bearer ', '')
    return get_user_from_token(token)
