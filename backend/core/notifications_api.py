"""Admin Notifications API endpoints using Django-Ninja."""
from ninja import Router
from django.contrib.auth import get_user_model
from typing import List
from .models import AdminNotification
from ninja import Schema
from typing import Optional
from datetime import datetime
from users.auth import jwt_auth

User = get_user_model()
router = Router()


def is_admin(user):
    """Check if the user is an admin."""
    return user and user.user_type == 'admin'


class AdminNotificationSchema(Schema):
    """Schema for admin notification."""
    id: int
    notification_type: str
    title: str
    message: str
    related_id: Optional[int] = None
    is_read: bool
    created_at: datetime


class ErrorSchema(Schema):
    """Generic error response schema."""
    error: str
    detail: Optional[str] = None


class MessageSchema(Schema):
    """Generic message response schema."""
    message: str


class BulkDeleteSchema(Schema):
    """Schema for bulk delete operations."""
    notification_ids: List[int]


@router.get("/notifications", response={200: List[AdminNotificationSchema], 400: ErrorSchema}, auth=jwt_auth)
def list_notifications(request):
    """
    Get all admin notifications.
    Requires admin authentication.
    """
    try:
        if not is_admin(request.auth):
            return 400, {"error": "Admin access required"}

        notifications = AdminNotification.objects.all()

        return 200, [
            {
                "id": notif.id,
                "notification_type": notif.notification_type,
                "title": notif.title,
                "message": notif.message,
                "related_id": notif.related_id,
                "is_read": notif.is_read,
                "created_at": notif.created_at
            }
            for notif in notifications
        ]
    except Exception as e:
        return 400, {"error": "Failed to fetch notifications", "detail": str(e)}


@router.get("/notifications/unread-count", response={200: dict, 400: ErrorSchema}, auth=jwt_auth)
def get_unread_count(request):
    """
    Get count of unread notifications.
    Requires admin authentication.
    """
    try:
        if not is_admin(request.auth):
            return 400, {"error": "Admin access required"}

        count = AdminNotification.objects.filter(is_read=False).count()
        return 200, {"unread_count": count}
    except Exception as e:
        return 400, {"error": "Failed to get unread count", "detail": str(e)}


@router.patch("/notifications/{notification_id}/read", response={200: AdminNotificationSchema, 400: ErrorSchema}, auth=jwt_auth)
def mark_as_read(request, notification_id: int):
    """
    Mark a notification as read.
    Requires admin authentication.
    """
    try:
        if not is_admin(request.auth):
            return 400, {"error": "Admin access required"}

        notification = AdminNotification.objects.get(id=notification_id)
        notification.is_read = True
        notification.save()

        return 200, {
            "id": notification.id,
            "notification_type": notification.notification_type,
            "title": notification.title,
            "message": notification.message,
            "related_id": notification.related_id,
            "is_read": notification.is_read,
            "created_at": notification.created_at
        }
    except AdminNotification.DoesNotExist:
        return 400, {"error": "Notification not found"}
    except Exception as e:
        return 400, {"error": "Failed to mark as read", "detail": str(e)}


@router.delete("/notifications/{notification_id}", response={200: MessageSchema, 400: ErrorSchema}, auth=jwt_auth)
def delete_notification(request, notification_id: int):
    """
    Delete a notification.
    Requires admin authentication.
    """
    try:
        if not is_admin(request.auth):
            return 400, {"error": "Admin access required"}

        notification = AdminNotification.objects.get(id=notification_id)
        notification.delete()

        return 200, {"message": "Notification deleted successfully"}
    except AdminNotification.DoesNotExist:
        return 400, {"error": "Notification not found"}
    except Exception as e:
        return 400, {"error": "Failed to delete notification", "detail": str(e)}


@router.post("/notifications/bulk-delete", response={200: MessageSchema, 400: ErrorSchema}, auth=jwt_auth)
def bulk_delete_notifications(request, data: BulkDeleteSchema):
    """
    Delete multiple notifications at once.
    Requires admin authentication.
    """
    try:
        if not is_admin(request.auth):
            return 400, {"error": "Admin access required"}

        count = AdminNotification.objects.filter(id__in=data.notification_ids).delete()[0]

        return 200, {"message": f"Successfully deleted {count} notification(s)"}
    except Exception as e:
        return 400, {"error": "Failed to delete notifications", "detail": str(e)}


@router.post("/notifications/mark-all-read", response={200: MessageSchema, 400: ErrorSchema}, auth=jwt_auth)
def mark_all_as_read(request):
    """
    Mark all notifications as read.
    Requires admin authentication.
    """
    try:
        if not is_admin(request.auth):
            return 400, {"error": "Admin access required"}

        count = AdminNotification.objects.filter(is_read=False).update(is_read=True)

        return 200, {"message": f"Marked {count} notification(s) as read"}
    except Exception as e:
        return 400, {"error": "Failed to mark all as read", "detail": str(e)}
