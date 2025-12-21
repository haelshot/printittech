"""Image upload API endpoints using Django-Ninja."""
from ninja import Router, Schema, File, UploadedFile, Form
from typing import Optional, List
from django.http import HttpRequest
from users.auth import jwt_auth
from .models import Image
from .image_service import ImageService

router = Router()


class ImageUploadSchema(Schema):
    """Schema for image upload request."""
    owner_type: str
    owner_id: int


class ImageResponseSchema(Schema):
    """Schema for image response."""
    id: str
    owner_type: str
    owner_id: int
    file_name: str
    file_path: str
    public_url: str
    mime_type: str
    size_bytes: int
    created_at: str


class MessageSchema(Schema):
    """Generic message response."""
    message: str


class ErrorSchema(Schema):
    """Generic error response."""
    error: str
    detail: Optional[str] = None


def is_admin(request):
    """Check if the authenticated user is an admin."""
    return hasattr(request, 'auth') and request.auth and request.auth.user_type == 'admin'


@router.post("/images/upload", response={201: ImageResponseSchema, 400: ErrorSchema}, auth=jwt_auth)
def upload_image(
    request: HttpRequest,
    file: UploadedFile = File(...),
    owner_type: str = Form(...),
    owner_id: int = Form(...)
):
    """
    Upload and optimize an image.

    Steps:
    1. Validate user permissions
    2. Validate image (MIME type, size)
    3. Optimize image (convert to WebP, resize, strip EXIF)
    4. Generate UUID-based filename
    5. Save to disk in appropriate folder
    6. Create database record
    7. Return public URL

    Args:
        file: Image file to upload
        owner_type: Type of owner (product, payment, order)
        owner_id: ID of the owner

    Returns:
        Image metadata including public URL
    """
    try:
        print(f"Upload request: owner_type={owner_type}, owner_id={owner_id}, file={file.name if file else 'None'}")

        # Validate owner_type
        valid_types = ['product', 'payment', 'order']
        if owner_type not in valid_types:
            return 400, {
                "error": "Invalid owner_type",
                "detail": f"Must be one of: {', '.join(valid_types)}"
            }

        # Permission check: only admins can upload product images
        # Customers can upload payment proofs for their own orders
        if owner_type == 'product' and not is_admin(request):
            return 400, {"error": "Admin access required for product images"}

        # For payment proofs, verify the order belongs to the user (unless admin)
        if owner_type == 'payment' and not is_admin(request):
            from orders.models import Order
            try:
                order = Order.objects.get(id=owner_id)
                if order.customer != request.auth:
                    return 400, {"error": "You can only upload payment proof for your own orders"}
            except Order.DoesNotExist:
                return 400, {"error": "Order not found"}

        # Save and optimize image
        try:
            print(f"Calling ImageService.save_image...")
            relative_path, mime_type, size_bytes = ImageService.save_image(file, owner_type)
            print(f"Image saved: {relative_path}, size: {size_bytes}")
        except ValueError as e:
            print(f"Validation error: {e}")
            return 400, {"error": "Image validation failed", "detail": str(e)}
        except Exception as e:
            print(f"Save error: {e}")
            import traceback
            traceback.print_exc()
            return 400, {"error": "Failed to save image", "detail": str(e)}

        # Create database record
        image = Image.objects.create(
            owner_type=owner_type,
            owner_id=owner_id,
            file_name=file.name,
            file_path=relative_path,
            mime_type=mime_type,
            size_bytes=size_bytes
        )

        return 201, {
            "id": str(image.id),
            "owner_type": image.owner_type,
            "owner_id": image.owner_id,
            "file_name": image.file_name,
            "file_path": image.file_path,
            "public_url": image.get_public_url(),
            "mime_type": image.mime_type,
            "size_bytes": image.size_bytes,
            "created_at": image.created_at.isoformat()
        }

    except Exception as e:
        return 400, {"error": "Failed to upload image", "detail": str(e)}


@router.get("/images/{owner_type}/{owner_id}", response={200: List[ImageResponseSchema], 400: ErrorSchema}, auth=jwt_auth)
def list_images(request: HttpRequest, owner_type: str, owner_id: int):
    """
    List all images for a specific owner.

    Args:
        owner_type: Type of owner (product, payment, order)
        owner_id: ID of the owner

    Returns:
        List of images
    """
    try:
        # Permission check for non-admin users
        if not is_admin(request):
            # Customers can only view images for their own orders
            if owner_type in ['payment', 'order']:
                from orders.models import Order
                try:
                    order = Order.objects.get(id=owner_id)
                    if order.customer != request.auth:
                        return 400, {"error": "Permission denied"}
                except Order.DoesNotExist:
                    return 400, {"error": "Order not found"}

        images = Image.objects.filter(owner_type=owner_type, owner_id=owner_id)

        return 200, [
            {
                "id": str(img.id),
                "owner_type": img.owner_type,
                "owner_id": img.owner_id,
                "file_name": img.file_name,
                "file_path": img.file_path,
                "public_url": img.get_public_url(),
                "mime_type": img.mime_type,
                "size_bytes": img.size_bytes,
                "created_at": img.created_at.isoformat()
            }
            for img in images
        ]

    except Exception as e:
        return 400, {"error": "Failed to list images", "detail": str(e)}


@router.delete("/images/{image_id}", response={200: MessageSchema, 400: ErrorSchema, 404: ErrorSchema}, auth=jwt_auth)
def delete_image(request: HttpRequest, image_id: str):
    """
    Delete an image.

    Steps:
    1. Verify permissions
    2. Delete file from disk
    3. Delete database record

    Args:
        image_id: UUID of the image

    Returns:
        Success message
    """
    try:
        # Get image record
        try:
            image = Image.objects.get(id=image_id)
        except Image.DoesNotExist:
            return 404, {"error": "Image not found"}

        # Permission check: only admins can delete product images
        # Customers can delete payment proofs for their own orders
        if image.owner_type == 'product' and not is_admin(request):
            return 400, {"error": "Admin access required to delete product images"}

        if image.owner_type in ['payment', 'order'] and not is_admin(request):
            from orders.models import Order
            try:
                order = Order.objects.get(id=image.owner_id)
                if order.customer != request.auth:
                    return 400, {"error": "Permission denied"}
            except Order.DoesNotExist:
                return 400, {"error": "Related order not found"}

        # Delete file from disk first
        file_deleted = ImageService.delete_image(image.file_path)

        if not file_deleted:
            # Log warning but continue with DB deletion
            print(f"Warning: Failed to delete file from disk: {image.file_path}")

        # Delete database record
        image.delete()

        return 200, {"message": "Image deleted successfully"}

    except Exception as e:
        return 400, {"error": "Failed to delete image", "detail": str(e)}
