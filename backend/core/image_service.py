"""
Image upload and optimization service.

This service provides:
1. Image validation (MIME type, size)
2. Image optimization (WebP conversion, resizing, EXIF stripping)
3. Storage abstraction (easy migration to S3/R2 later)
4. Secure filename generation
"""

import os
import uuid
import mimetypes
from pathlib import Path
from typing import Tuple, Optional
from PIL import Image as PILImage
from django.conf import settings
from django.core.files.uploadedfile import UploadedFile


class ImageService:
    """
    Service for handling image uploads with optimization.

    Storage-backend agnostic design allows easy migration to S3/R2 in the future
    by simply replacing the storage methods while keeping the same interface.
    """

    # Configuration
    ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
    MAX_SIZE_MB = 5
    MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024

    # Image optimization settings
    MAX_WIDTH = 2000
    WEBP_QUALITY = 80

    # Folder mapping for different owner types
    FOLDER_MAPPING = {
        'product': 'products',
        'payment': 'payments',
        'order': 'orders',
    }

    @classmethod
    def get_upload_base_dir(cls) -> Path:
        """Get the base upload directory from settings or use default."""
        base_dir = getattr(settings, 'UPLOAD_BASE_DIR', '/home/getittec/public_html/uploads')
        return Path(base_dir)

    @classmethod
    def get_public_url_base(cls) -> str:
        """Get the public URL base from settings."""
        return getattr(settings, 'UPLOAD_PUBLIC_URL', 'https://get-ittech.com/uploads')

    @classmethod
    def validate_image(cls, file: UploadedFile) -> Tuple[bool, Optional[str]]:
        """
        Validate uploaded image file.

        Args:
            file: Uploaded file object

        Returns:
            Tuple of (is_valid, error_message)
        """
        # Check file size
        if file.size > cls.MAX_SIZE_BYTES:
            return False, f"File size exceeds maximum of {cls.MAX_SIZE_MB}MB"

        # Validate MIME type (not just extension)
        mime_type = file.content_type
        if mime_type not in cls.ALLOWED_MIME_TYPES:
            return False, f"Invalid file type. Allowed types: JPEG, PNG, WebP, GIF"

        # Additional validation: try to open the image with PIL
        try:
            file.seek(0)
            img = PILImage.open(file)
            img.verify()  # Verify it's actually a valid image
            file.seek(0)  # Reset file pointer after verification
        except Exception as e:
            return False, f"Invalid image file: {str(e)}"

        return True, None

    @classmethod
    def optimize_image(cls, file: UploadedFile) -> PILImage.Image:
        """
        Optimize image: convert to WebP, resize if needed, strip EXIF.

        Args:
            file: Uploaded file object

        Returns:
            Optimized PIL Image object
        """
        # Open image
        file.seek(0)
        img = PILImage.open(file)

        # Convert RGBA to RGB if necessary (WebP requires RGB)
        if img.mode in ('RGBA', 'LA', 'P'):
            # Create a white background
            background = PILImage.new('RGB', img.size, (255, 255, 255))
            if img.mode == 'P':
                img = img.convert('RGBA')
            background.paste(img, mask=img.split()[-1] if img.mode in ('RGBA', 'LA') else None)
            img = background
        elif img.mode != 'RGB':
            img = img.convert('RGB')

        # Resize if width exceeds maximum
        if img.width > cls.MAX_WIDTH:
            # Calculate new height maintaining aspect ratio
            ratio = cls.MAX_WIDTH / img.width
            new_height = int(img.height * ratio)
            img = img.resize((cls.MAX_WIDTH, new_height), PILImage.Resampling.LANCZOS)

        # EXIF data is automatically stripped when saving to WebP

        return img

    @classmethod
    def generate_filename(cls, owner_type: str) -> str:
        """
        Generate secure UUID-based filename.

        Args:
            owner_type: Type of owner (product, payment, order)

        Returns:
            Generated filename with .webp extension
        """
        file_uuid = uuid.uuid4()
        return f"{file_uuid}.webp"

    @classmethod
    def get_storage_path(cls, owner_type: str, filename: str) -> Tuple[Path, str]:
        """
        Get the full storage path and relative path for a file.

        Args:
            owner_type: Type of owner (product, payment, order)
            filename: Generated filename

        Returns:
            Tuple of (absolute_path, relative_path)
        """
        folder = cls.FOLDER_MAPPING.get(owner_type, 'other')
        base_dir = cls.get_upload_base_dir()

        # Create full directory path
        full_dir = base_dir / folder
        full_dir.mkdir(parents=True, exist_ok=True)

        # Full file path
        full_path = full_dir / filename

        # Relative path for database storage
        relative_path = f"uploads/{folder}/{filename}"

        return full_path, relative_path

    @classmethod
    def save_image(cls, file: UploadedFile, owner_type: str) -> Tuple[str, str, int]:
        """
        Save optimized image to disk.

        Args:
            file: Uploaded file object
            owner_type: Type of owner (product, payment, order)

        Returns:
            Tuple of (relative_path, mime_type, size_bytes)

        Raises:
            ValueError: If validation fails
        """
        print(f"ImageService.save_image called: owner_type={owner_type}, file_size={file.size}")

        # Validate image
        is_valid, error_msg = cls.validate_image(file)
        if not is_valid:
            print(f"Validation failed: {error_msg}")
            raise ValueError(error_msg)

        print("Validation passed, starting optimization...")

        # Optimize image
        optimized_img = cls.optimize_image(file)

        # Generate filename and paths
        filename = cls.generate_filename(owner_type)
        full_path, relative_path = cls.get_storage_path(owner_type, filename)

        # Save optimized image as WebP
        optimized_img.save(
            full_path,
            format='WEBP',
            quality=cls.WEBP_QUALITY,
            method=6,  # 0-6, higher is slower but better compression
            optimize=True
        )

        # Get file size
        size_bytes = full_path.stat().st_size

        # MIME type is always webp after optimization
        mime_type = 'image/webp'

        return relative_path, mime_type, size_bytes

    @classmethod
    def delete_image(cls, file_path: str) -> bool:
        """
        Delete image from disk.

        Args:
            file_path: Relative file path from database

        Returns:
            True if deleted successfully, False otherwise
        """
        try:
            # Convert relative path to absolute path
            base_dir = cls.get_upload_base_dir().parent  # Go up one level to get public_html
            full_path = base_dir / file_path

            if full_path.exists():
                full_path.unlink()
                return True
            return False
        except Exception as e:
            print(f"Error deleting image: {e}")
            return False

    @classmethod
    def get_public_url(cls, relative_path: str) -> str:
        """
        Get public URL for an image.

        Args:
            relative_path: Relative file path from database

        Returns:
            Full public URL
        """
        base_url = cls.get_public_url_base()
        # Remove 'uploads/' prefix if present since base_url includes it
        path = relative_path.replace('uploads/', '', 1) if relative_path.startswith('uploads/') else relative_path
        return f"{base_url}/{path}"
