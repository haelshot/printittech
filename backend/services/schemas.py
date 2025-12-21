"""Django-Ninja schemas for product/service endpoints."""
from ninja import Schema
from typing import Optional
from datetime import datetime
from decimal import Decimal


def _resolve_product_image_url(obj):
    if obj.image:
        return obj.image.url
    try:
        from core.models import Image
        image = Image.objects.filter(owner_type='product', owner_id=obj.id).first()
        if image:
            return image.get_public_url()
    except Exception:
        pass
    if obj.image_url:
        return obj.image_url
    return None


class ProductCreateSchema(Schema):
    """Schema for creating a product."""
    name: str
    category: str
    description: str
    short_description: Optional[str] = ""
    base_price: Decimal
    pricing_method: Optional[str] = "per_copy"
    dimension_unit: Optional[str] = "cm"
    specifications: Optional[dict] = {}
    image_url: Optional[str] = None
    status: Optional[str] = "active"
    is_featured: Optional[bool] = False
    meta_title: Optional[str] = ""
    meta_description: Optional[str] = ""


class ProductUpdateSchema(Schema):
    """Schema for updating a product."""
    name: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    base_price: Optional[Decimal] = None
    pricing_method: Optional[str] = None
    dimension_unit: Optional[str] = None
    specifications: Optional[dict] = None
    image_url: Optional[str] = None
    status: Optional[str] = None
    is_featured: Optional[bool] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None


class ProductSchema(Schema):
    """Schema for product output."""
    id: int
    name: str
    slug: str
    category: str
    description: str
    short_description: str
    base_price: str  # Formatted as string with currency
    pricing_method: str
    dimension_unit: str
    specifications: dict
    image: Optional[str] = None
    image_url: Optional[str] = None
    status: str
    is_featured: bool
    average_rating: float
    total_ratings: int
    created_at: datetime
    updated_at: datetime
    meta_title: str
    meta_description: str

    @staticmethod
    def resolve_base_price(obj):
        """Format price as string with Naira symbol."""
        return f"₦{obj.base_price:,.2f}"

    @staticmethod
    def resolve_image(obj):
        """Return full image URL if image exists."""
        return _resolve_product_image_url(obj)

    @staticmethod
    def resolve_image_url(obj):
        """Return image URL with upload fallback."""
        return _resolve_product_image_url(obj)

    @staticmethod
    def resolve_average_rating(obj):
        """Convert Decimal to float for average rating."""
        return float(obj.average_rating)


class ProductListSchema(Schema):
    """Simplified schema for product listing."""
    id: int
    name: str
    slug: str
    category: str
    short_description: str
    base_price: str
    pricing_method: str
    dimension_unit: str
    image: Optional[str] = None
    image_url: Optional[str] = None
    status: str
    is_featured: bool
    average_rating: float
    total_ratings: int

    @staticmethod
    def resolve_base_price(obj):
        """Format price as string with Naira symbol."""
        return f"₦{obj.base_price:,.2f}"

    @staticmethod
    def resolve_image(obj):
        """Return full image URL if image exists."""
        return _resolve_product_image_url(obj)

    @staticmethod
    def resolve_image_url(obj):
        """Return image URL with upload fallback."""
        return _resolve_product_image_url(obj)

    @staticmethod
    def resolve_average_rating(obj):
        """Convert Decimal to float for average rating."""
        return float(obj.average_rating)


class MessageSchema(Schema):
    """Generic message response schema."""
    message: str


class ErrorSchema(Schema):
    """Generic error response schema."""
    error: str
    detail: Optional[str] = None
