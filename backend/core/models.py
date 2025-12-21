from django.db import models
import uuid


class AdminNotification(models.Model):
    """Store admin notifications for display in admin dashboard."""

    TYPE_CHOICES = [
        ('new_order', 'New Order'),
        ('payment_proof', 'Payment Proof Uploaded'),
        ('dispute', 'Order Dispute'),
        ('review', 'New Review'),
        ('contact', 'Contact Form Submission'),
        ('other', 'Other'),
    ]

    notification_type = models.CharField(max_length=50, choices=TYPE_CHOICES, default='other')
    title = models.CharField(max_length=200)
    message = models.TextField()
    related_id = models.IntegerField(null=True, blank=True, help_text="ID of related object (order, review, etc.)")
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_read', '-created_at']),
        ]

    def __str__(self):
        return f"{self.title} - {'Read' if self.is_read else 'Unread'}"


class Image(models.Model):
    """
    Store metadata for uploaded images.
    Actual image files are stored on disk, not in the database.

    This model is designed to be storage-backend agnostic,
    allowing easy migration to S3/R2 in the future.
    """

    OWNER_TYPE_CHOICES = [
        ('product', 'Product'),
        ('payment', 'Payment Proof'),
        ('order', 'Order Graphics'),
    ]

    # Primary key as UUID for security
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Owner reference (polymorphic relationship)
    owner_type = models.CharField(max_length=20, choices=OWNER_TYPE_CHOICES, db_index=True)
    owner_id = models.IntegerField(db_index=True, help_text="ID of the related product/order/payment")

    # File metadata
    file_name = models.CharField(max_length=255, help_text="Original filename (for reference)")
    file_path = models.CharField(max_length=500, help_text="Relative path from upload root, e.g., 'uploads/products/uuid.webp'")
    mime_type = models.CharField(max_length=50, help_text="MIME type, e.g., 'image/webp'")
    size_bytes = models.IntegerField(help_text="File size in bytes after optimization")

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['owner_type', 'owner_id']),
            models.Index(fields=['created_at']),
        ]

    def __str__(self):
        return f"{self.owner_type} image: {self.file_name} ({self.id})"

    def get_public_url(self):
        """
        Get the public URL for this image.
        This method abstracts the storage backend, making it easy to switch to S3/R2 later.
        """
        from .image_service import ImageService
        return ImageService.get_public_url(self.file_path)
