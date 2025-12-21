from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.db.models import Avg, Count
from .models import Review


@receiver(post_save, sender=Review)
def update_product_rating_on_save(sender, instance, created, **kwargs):
    """Update product rating when a review is created or updated."""
    if instance.product:
        product = instance.product

        # Calculate aggregated ratings
        ratings_data = Review.objects.filter(
            product=product
        ).aggregate(
            avg_rating=Avg('rating'),
            total_count=Count('id')
        )

        # Update product fields
        product.average_rating = ratings_data['avg_rating'] or 0.00
        product.total_ratings = ratings_data['total_count'] or 0
        product.save(update_fields=['average_rating', 'total_ratings'])


@receiver(post_delete, sender=Review)
def update_product_rating_on_delete(sender, instance, **kwargs):
    """Update product rating when a review is deleted."""
    if instance.product:
        product = instance.product

        # Recalculate ratings
        ratings_data = Review.objects.filter(
            product=product
        ).aggregate(
            avg_rating=Avg('rating'),
            total_count=Count('id')
        )

        product.average_rating = ratings_data['avg_rating'] or 0.00
        product.total_ratings = ratings_data['total_count'] or 0
        product.save(update_fields=['average_rating', 'total_ratings'])
