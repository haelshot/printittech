from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class Product(models.Model):
    """Product/Service model for printing services."""

    CATEGORY_CHOICES = [
        ('business_cards', 'Business Cards'),
        ('flyers', 'Flyers'),
        ('banners', 'Banners'),
        ('stickers', 'Stickers'),
        ('brochures', 'Brochures'),
        ('posters', 'Posters'),
        ('booklets', 'Booklets'),
        ('calendars', 'Calendars'),
        ('other', 'Other'),
    ]

    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('out_of_stock', 'Out of Stock'),
    ]

    PRICING_METHOD_CHOICES = [
        ('per_copy', 'Per copy'),
        ('per_area', 'Per area (length x width)'),
        ('per_area_copy', 'Per area x copies'),
        ('flat', 'Flat price'),
    ]

    # Basic Information
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    description = models.TextField()
    short_description = models.CharField(max_length=300, blank=True)

    # Pricing
    base_price = models.DecimalField(max_digits=10, decimal_places=2)
    pricing_method = models.CharField(
        max_length=30,
        choices=PRICING_METHOD_CHOICES,
        default='per_copy'
    )
    dimension_unit = models.CharField(max_length=20, blank=True, default='cm')

    # Product Details
    specifications = models.JSONField(default=dict, blank=True, help_text="Store specifications like size, material, etc.")

    # Images
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    image_url = models.URLField(blank=True, null=True, help_text="Alternative to uploaded image")

    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')
    is_featured = models.BooleanField(default=False)

    # Ratings
    average_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.00, help_text="Average product rating from 0.00 to 5.00")
    total_ratings = models.IntegerField(default=0, help_text="Total number of ratings received")

    # Metadata
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_products')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # SEO
    meta_title = models.CharField(max_length=200, blank=True)
    meta_description = models.CharField(max_length=300, blank=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['category', 'status']),
            models.Index(fields=['slug']),
        ]

    def __str__(self):
        return self.name

    def get_display_price(self):
        """Return formatted price."""
        return f"₦{self.base_price:,.2f}"

    def calculate_price(self, number_of_copies=1, length=None, width=None):
        """Calculate price based on the configured pricing method."""
        from decimal import Decimal

        copies = max(int(number_of_copies or 1), 1)

        if self.pricing_method == 'flat':
            return self.base_price

        if self.pricing_method == 'per_copy':
            return self.base_price * Decimal(copies)

        if self.pricing_method in ('per_area', 'per_area_copy'):
            if length is None or width is None:
                raise ValueError("Length and width are required for area-based pricing.")
            if length <= 0 or width <= 0:
                raise ValueError("Length and width must be greater than zero.")
            area_total = self.base_price * Decimal(length) * Decimal(width)
            if self.pricing_method == 'per_area_copy':
                area_total *= Decimal(copies)
            return area_total

        return self.base_price * Decimal(copies)
