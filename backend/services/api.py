"""Product/Service API endpoints using Django-Ninja."""
from ninja import Router, File
from ninja.files import UploadedFile
from typing import List
from django.shortcuts import get_object_or_404
from django.utils.text import slugify
from users.auth import jwt_auth
from .models import Product
from .schemas import (
    ProductCreateSchema,
    ProductUpdateSchema,
    ProductSchema,
    ProductListSchema,
    MessageSchema,
    ErrorSchema
)

router = Router()


def is_admin(request):
    """Check if the authenticated user is an admin."""
    return hasattr(request, 'auth') and request.auth and request.auth.user_type == 'admin'


@router.get("/products", response={200: List[ProductListSchema]})
def list_products(request, category: str = None, status: str = None, featured: bool = None):
    """
    List all products with optional filters.
    Public endpoint - no authentication required.
    """
    products = Product.objects.all()

    # Apply filters
    if category:
        products = products.filter(category=category)

    if status:
        products = products.filter(status=status)
    else:
        # By default, only show active products to public
        products = products.filter(status='active')

    if featured is not None:
        products = products.filter(is_featured=featured)

    return 200, products


@router.get("/admin/products", response={200: List[ProductListSchema], 403: ErrorSchema}, auth=jwt_auth)
def list_all_products_admin(request, category: str = None, status: str = None, featured: bool = None):
    """
    List ALL products with optional filters (including inactive).
    Admin only endpoint - shows all products regardless of status.
    """
    if not is_admin(request):
        return 403, {"error": "Admin privileges required"}

    products = Product.objects.all()

    # Apply filters
    if category:
        products = products.filter(category=category)

    if status:
        products = products.filter(status=status)
    # No default status filter for admin - show all

    if featured is not None:
        products = products.filter(is_featured=featured)

    return 200, products


@router.get("/products/{product_id}", response={200: ProductSchema, 404: ErrorSchema})
def get_product(request, product_id: int):
    """
    Get a single product by ID.
    Public endpoint - no authentication required.
    """
    product = get_object_or_404(Product, id=product_id)
    return 200, product


@router.get("/products/slug/{slug}", response={200: ProductSchema, 404: ErrorSchema})
def get_product_by_slug(request, slug: str):
    """
    Get a single product by slug.
    Public endpoint - no authentication required.
    """
    product = get_object_or_404(Product, slug=slug)
    return 200, product


@router.post("/admin/products", response={201: ProductSchema, 400: ErrorSchema, 403: ErrorSchema}, auth=jwt_auth)
def create_product(request, data: ProductCreateSchema):
    """
    Create a new product.
    Admin only endpoint.
    """
    if not is_admin(request):
        return 403, {"error": "Admin privileges required"}

    try:
        # Generate slug from name
        slug = slugify(data.name)
        base_slug = slug
        counter = 1

        # Ensure slug is unique
        while Product.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{counter}"
            counter += 1

        # Create product
        product = Product.objects.create(
            name=data.name,
            slug=slug,
            category=data.category,
            description=data.description,
            short_description=data.short_description,
            base_price=data.base_price,
            pricing_method=data.pricing_method,
            dimension_unit=data.dimension_unit,
            specifications=data.specifications,
            image_url=data.image_url,
            status=data.status,
            is_featured=data.is_featured,
            meta_title=data.meta_title or data.name,
            meta_description=data.meta_description or data.short_description,
            created_by=request.auth
        )

        return 201, product
    except Exception as e:
        return 400, {"error": "Failed to create product", "detail": str(e)}


@router.put("/admin/products/{product_id}", response={200: ProductSchema, 400: ErrorSchema, 403: ErrorSchema, 404: ErrorSchema}, auth=jwt_auth)
def update_product(request, product_id: int, data: ProductUpdateSchema):
    """
    Update an existing product.
    Admin only endpoint.
    """
    if not is_admin(request):
        return 403, {"error": "Admin privileges required"}

    product = get_object_or_404(Product, id=product_id)

    try:
        # Update only provided fields
        update_data = data.dict(exclude_unset=True)

        # If name is updated, regenerate slug
        if 'name' in update_data:
            slug = slugify(update_data['name'])
            base_slug = slug
            counter = 1

            while Product.objects.filter(slug=slug).exclude(id=product_id).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1

            product.slug = slug

        # Update fields
        for field, value in update_data.items():
            if field != 'name':  # name already handled with slug
                setattr(product, field, value)

        if 'name' in update_data:
            product.name = update_data['name']

        product.save()

        return 200, product
    except Exception as e:
        return 400, {"error": "Failed to update product", "detail": str(e)}


@router.delete("/admin/products/{product_id}", response={200: MessageSchema, 403: ErrorSchema, 404: ErrorSchema}, auth=jwt_auth)
def delete_product(request, product_id: int):
    """
    Delete a product.
    Admin only endpoint.
    """
    if not is_admin(request):
        return 403, {"error": "Admin privileges required"}

    product = get_object_or_404(Product, id=product_id)
    product_name = product.name
    product.delete()

    return 200, {"message": f"Product '{product_name}' deleted successfully"}


@router.get("/categories", response={200: List[dict]})
def list_categories(request):
    """
    Get all available product categories.
    Public endpoint.
    """
    return 200, [
        {"value": choice[0], "label": choice[1]}
        for choice in Product.CATEGORY_CHOICES
    ]
