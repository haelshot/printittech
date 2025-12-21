"""Reviews API endpoints using Django-Ninja."""
from ninja import Router
from django.contrib.auth import get_user_model
from django.conf import settings
from typing import List
from .models import Review, PrintMostResponse, CustomerPrintMost
from .schemas import (
    ReviewCreateSchema,
    ReviewSchema,
    OrderReviewCreateSchema,
    ProductReviewSchema,
    OrderReviewCheckSchema,
    PrintMostResponseSchema,
    PrintMostSuggestionSchema,
    PrintMostSubmitSchema,
    MessageSchema,
    ErrorSchema,
    CustomerInfoSchema
)
from users.auth import jwt_auth
from core.email_service import EmailService
from core.models import AdminNotification

User = get_user_model()
router = Router()


@router.post("/reviews", response={201: ReviewSchema, 400: ErrorSchema}, auth=jwt_auth)
def create_review(request, data: ReviewCreateSchema):
    """
    Create a new review.
    Requires JWT authentication.
    """
    try:
        user = request.auth

        # Validate rating
        if data.rating < 1 or data.rating > 5:
            return 400, {"error": "Rating must be between 1 and 5"}

        # Create review
        review = Review.objects.create(
            customer=user,
            rating=data.rating,
            title=data.title,
            comment=data.comment,
            order_id=data.order_id
        )

        # Send email notification to admin
        try:
            subject = f"New Review Submitted - {data.rating} Stars"
            text_content = f"""
A new review has been submitted:

Customer: {user.first_name} {user.last_name} ({user.email})
Rating: {data.rating}/5 stars
Title: {data.title}
Comment: {data.comment}

View all reviews in your admin dashboard.
            """
            html_content = f"""
<h2>New Review Submitted</h2>
<p><strong>Customer:</strong> {user.first_name} {user.last_name} ({user.email})</p>
<p><strong>Rating:</strong> {data.rating}/5 stars</p>
<p><strong>Title:</strong> {data.title}</p>
<p><strong>Comment:</strong></p>
<p>{data.comment}</p>
<br>
<p>View all reviews in your admin dashboard.</p>
            """
            EmailService.send_email(
                settings.ADMIN_EMAIL,
                subject,
                text_content,
                html_content
            )

            # Create admin notification
            AdminNotification.objects.create(
                notification_type='review',
                title=f"New Review - {data.rating} Stars",
                message=f"Customer: {user.first_name} {user.last_name}\nRating: {data.rating}/5\nTitle: {data.title}\nComment: {data.comment}",
                related_id=review.id
            )
        except Exception as e:
            print(f"Failed to send review notification email: {e}")

        # Return review with customer info
        return 201, {
            "id": review.id,
            "customer": {
                "id": user.id,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name
            },
            "rating": review.rating,
            "title": review.title,
            "comment": review.comment,
            "order_id": review.order_id,
            "created_at": review.created_at,
            "updated_at": review.updated_at
        }
    except Exception as e:
        return 400, {"error": "Failed to create review", "detail": str(e)}


@router.get("/reviews", response={200: List[ReviewSchema], 400: ErrorSchema}, auth=jwt_auth)
def list_customer_reviews(request):
    """
    Get all reviews by the authenticated customer.
    Requires JWT authentication.
    """
    try:
        user = request.auth
        reviews = Review.objects.filter(customer=user).select_related('customer')

        return 200, [
            {
                "id": review.id,
                "customer": {
                    "id": review.customer.id,
                    "email": review.customer.email,
                    "first_name": review.customer.first_name,
                    "last_name": review.customer.last_name
                },
                "rating": review.rating,
                "title": review.title,
                "comment": review.comment,
                "order_id": review.order_id,
                "created_at": review.created_at,
                "updated_at": review.updated_at
            }
            for review in reviews
        ]
    except Exception as e:
        return 400, {"error": "Failed to fetch reviews", "detail": str(e)}


@router.get("/admin/reviews", response={200: List[ReviewSchema], 400: ErrorSchema}, auth=jwt_auth)
def list_all_reviews(request):
    """
    Get all reviews (admin only).
    Requires JWT authentication and admin privileges.
    """
    try:
        user = request.auth

        # Check if user is admin
        if user.user_type != 'admin':
            return 400, {"error": "Access denied. Admin privileges required."}

        reviews = Review.objects.all().select_related('customer')

        return 200, [
            {
                "id": review.id,
                "customer": {
                    "id": review.customer.id,
                    "email": review.customer.email,
                    "first_name": review.customer.first_name,
                    "last_name": review.customer.last_name
                },
                "rating": review.rating,
                "title": review.title,
                "comment": review.comment,
                "order_id": review.order_id,
                "created_at": review.created_at,
                "updated_at": review.updated_at
            }
            for review in reviews
        ]
    except Exception as e:
        return 400, {"error": "Failed to fetch reviews", "detail": str(e)}


@router.get("/print-most/suggestions", response={200: List[PrintMostSuggestionSchema], 400: ErrorSchema})
def get_print_most_suggestions(request, q: str = ""):
    """
    Get suggestions for 'what do you print most' based on query.
    Returns matching responses sorted by popularity.
    """
    try:
        if q:
            # Search for responses that contain the query (case-insensitive)
            responses = PrintMostResponse.objects.filter(
                response_text__icontains=q
            )[:10]
        else:
            # Return top 10 most popular responses
            responses = PrintMostResponse.objects.all()[:10]

        return 200, [
            {
                "response_text": response.response_text,
                "count": response.count
            }
            for response in responses
        ]
    except Exception as e:
        return 400, {"error": "Failed to fetch suggestions", "detail": str(e)}


@router.post("/print-most", response={200: MessageSchema, 400: ErrorSchema}, auth=jwt_auth)
def submit_print_most(request, data: PrintMostSubmitSchema):
    """
    Submit or update what the customer prints most.
    Requires JWT authentication.
    """
    try:
        user = request.auth
        response_text = data.response_text.strip().lower()

        if not response_text:
            return 400, {"error": "Response text cannot be empty"}

        # Get or create the response
        response, created = PrintMostResponse.objects.get_or_create(
            response_text=response_text,
            defaults={'count': 0}
        )

        # Check if customer already has a response
        try:
            customer_response = CustomerPrintMost.objects.get(customer=user)
            old_response = customer_response.response

            # If changing to a different response
            if old_response.id != response.id:
                # Decrement old response count
                if old_response.count > 0:
                    old_response.count -= 1
                    old_response.save()

                # Increment new response count
                response.count += 1
                response.save()

                # Update customer's response
                customer_response.response = response
                customer_response.save()
            # If same response, do nothing
        except CustomerPrintMost.DoesNotExist:
            # First time submission
            response.count += 1
            response.save()

            CustomerPrintMost.objects.create(
                customer=user,
                response=response
            )

        return 200, {"message": "Response saved successfully"}
    except Exception as e:
        return 400, {"error": "Failed to save response", "detail": str(e)}


@router.get("/print-most/my-response", response={200: PrintMostSuggestionSchema, 404: ErrorSchema}, auth=jwt_auth)
def get_my_print_most(request):
    """
    Get the authenticated customer's 'what do you print most' response.
    Requires JWT authentication.
    """
    try:
        user = request.auth
        customer_response = CustomerPrintMost.objects.select_related('response').get(customer=user)

        return 200, {
            "response_text": customer_response.response.response_text,
            "count": customer_response.response.count
        }
    except CustomerPrintMost.DoesNotExist:
        return 404, {"error": "No response found"}
    except Exception as e:
        return 400, {"error": "Failed to fetch response", "detail": str(e)}


@router.get("/admin/print-most/stats", response={200: List[PrintMostResponseSchema], 400: ErrorSchema}, auth=jwt_auth)
def get_print_most_stats(request):
    """
    Get statistics for 'what do you print most' responses (admin only).
    Requires JWT authentication and admin privileges.
    """
    try:
        user = request.auth

        # Check if user is admin
        if user.user_type != 'admin':
            return 400, {"error": "Access denied. Admin privileges required."}

        responses = PrintMostResponse.objects.filter(count__gt=0).order_by('-count')

        return 200, [
            {
                "id": response.id,
                "response_text": response.response_text,
                "count": response.count
            }
            for response in responses
        ]
    except Exception as e:
        return 400, {"error": "Failed to fetch statistics", "detail": str(e)}


@router.post("/reviews/order/{order_id}", response={201: ReviewSchema, 400: ErrorSchema, 403: ErrorSchema}, auth=jwt_auth)
def create_order_review(request, order_id: int, data: OrderReviewCreateSchema):
    """
    Create a product rating for a specific order.
    Validates:
    - Order exists and belongs to customer
    - Order is delivered/completed
    - No duplicate review for this order
    """
    from orders.models import Order

    try:
        # Get order with product
        order = Order.objects.select_related('product').get(id=order_id)

        # Validation 1: Customer owns the order
        if order.customer != request.auth:
            return 403, {"error": "You don't have permission to review this order"}

        # Validation 2: Order is delivered or completed
        if order.status not in ['delivered', 'completed']:
            return 400, {"error": "You can only rate products from delivered or completed orders"}

        # Validation 3: Check for duplicate review
        existing_review = Review.objects.filter(order=order).first()
        if existing_review:
            return 400, {"error": "You have already rated this order"}

        # Validate rating
        if data.rating < 1 or data.rating > 5:
            return 400, {"error": "Rating must be between 1 and 5"}

        # Create review linked to both order and product
        review = Review.objects.create(
            customer=request.auth,
            product=order.product,
            order=order,
            rating=data.rating,
            title=data.title,
            comment=data.comment
        )

        # Signal will automatically update product ratings

        # Send email notification to admin
        try:
            subject = f"New Product Review - {data.rating} Stars"
            text_content = f"""
A new product review has been submitted:

Product: {order.product.name}
Customer: {request.auth.first_name} {request.auth.last_name} ({request.auth.email})
Rating: {data.rating}/5 stars
Title: {data.title}
Comment: {data.comment}

View in admin dashboard.
            """
            html_content = f"""
<h2>New Product Review</h2>
<p><strong>Product:</strong> {order.product.name}</p>
<p><strong>Customer:</strong> {request.auth.first_name} {request.auth.last_name} ({request.auth.email})</p>
<p><strong>Rating:</strong> {data.rating}/5 stars</p>
<p><strong>Title:</strong> {data.title}</p>
<p><strong>Comment:</strong></p>
<p>{data.comment}</p>
            """
            EmailService.send_email(
                settings.ADMIN_EMAIL,
                subject,
                text_content,
                html_content
            )

            # Create admin notification
            AdminNotification.objects.create(
                notification_type='review',
                title=f"New Product Review - {data.rating} Stars",
                message=f"Product: {order.product.name}\nCustomer: {request.auth.first_name} {request.auth.last_name}\nRating: {data.rating}/5\nTitle: {data.title}\nComment: {data.comment}",
                related_id=review.id
            )
        except Exception as e:
            print(f"Failed to send review notification email: {e}")

        return 201, {
            "id": review.id,
            "customer": {
                "id": request.auth.id,
                "email": request.auth.email,
                "first_name": request.auth.first_name,
                "last_name": request.auth.last_name
            },
            "rating": review.rating,
            "title": review.title,
            "comment": review.comment,
            "order_id": review.order_id,
            "created_at": review.created_at,
            "updated_at": review.updated_at
        }
    except Order.DoesNotExist:
        return 400, {"error": "Order not found"}
    except Exception as e:
        return 400, {"error": "Failed to create review", "detail": str(e)}


@router.get("/products/{product_id}/reviews", response={200: List[ProductReviewSchema], 400: ErrorSchema})
def get_product_reviews(request, product_id: int):
    """
    Get all reviews for a specific product.
    Public endpoint - anyone can view product reviews.
    """
    from services.models import Product

    try:
        product = Product.objects.get(id=product_id)
        reviews = Review.objects.filter(product=product).select_related('customer').order_by('-created_at')

        return 200, [
            {
                "id": review.id,
                "customer": {
                    "id": review.customer.id,
                    "email": review.customer.email,
                    "first_name": review.customer.first_name,
                    "last_name": review.customer.last_name
                },
                "rating": review.rating,
                "title": review.title,
                "comment": review.comment,
                "created_at": review.created_at,
                "updated_at": review.updated_at
            }
            for review in reviews
        ]
    except Product.DoesNotExist:
        return 400, {"error": "Product not found"}
    except Exception as e:
        return 400, {"error": "Failed to fetch reviews", "detail": str(e)}


@router.get("/orders/{order_id}/review-status", response={200: OrderReviewCheckSchema, 400: ErrorSchema}, auth=jwt_auth)
def check_order_review_status(request, order_id: int):
    """
    Check if an order has been reviewed.
    Returns order_id, has_review flag, and review_id if exists.
    """
    try:
        review = Review.objects.filter(order_id=order_id).first()

        return 200, {
            "order_id": order_id,
            "has_review": review is not None,
            "review_id": review.id if review else None
        }
    except Exception as e:
        return 400, {"error": "Failed to check review status", "detail": str(e)}
