from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()


class Review(models.Model):
    """Customer reviews and feedback."""

    RATING_CHOICES = [
        (1, '1 - Poor'),
        (2, '2 - Fair'),
        (3, '3 - Good'),
        (4, '4 - Very Good'),
        (5, '5 - Excellent'),
    ]

    customer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews')
    rating = models.IntegerField(choices=RATING_CHOICES)
    title = models.CharField(max_length=200)
    comment = models.TextField()
    order = models.ForeignKey('orders.Order', on_delete=models.SET_NULL, null=True, blank=True, related_name='reviews')
    product = models.ForeignKey('services.Product', on_delete=models.CASCADE, related_name='reviews', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['order', 'product'],
                name='unique_order_product_review',
                condition=models.Q(order__isnull=False)
            )
        ]

    def __str__(self):
        return f"Review by {self.customer.email} - {self.rating} stars"


class PrintMostResponse(models.Model):
    """Tracks what customers print the most."""

    response_text = models.CharField(max_length=200, unique=True)
    count = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-count', 'response_text']

    def __str__(self):
        return f"{self.response_text} ({self.count})"


class CustomerPrintMost(models.Model):
    """Links customers to their 'what do you print most' response."""

    customer = models.OneToOneField(User, on_delete=models.CASCADE, related_name='print_most')
    response = models.ForeignKey(PrintMostResponse, on_delete=models.CASCADE, related_name='customers')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Customer Print Most Response"
        verbose_name_plural = "Customer Print Most Responses"

    def __str__(self):
        return f"{self.customer.email} - {self.response.response_text}"
