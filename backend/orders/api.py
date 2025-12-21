"""Order API endpoints using Django-Ninja."""
import secrets
from ninja import Router
from typing import List
from django.shortcuts import get_object_or_404
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from users.auth import jwt_auth
from .models import Order
from services.models import Product
from .schemas import (
    OrderCreateSchema,
    AdminOfflineOrderCreateSchema,
    OrderUpdateSchema,
    OrderListSchema,
    OrderDetailSchema,
    MessageSchema,
    ErrorSchema
)
from core.email_service import EmailService
from core.models import AdminNotification

router = Router()
User = get_user_model()


def is_admin(request):
    """Check if the authenticated user is an admin."""
    return hasattr(request, 'auth') and request.auth and request.auth.user_type == 'admin'


@router.post("/orders", response={201: OrderDetailSchema, 400: ErrorSchema, 401: ErrorSchema}, auth=jwt_auth)
def create_order(request, data: OrderCreateSchema):
    """
    Create a new order.
    Customer only endpoint.
    """
    try:
        # Get product
        product = get_object_or_404(Product, id=data.product_id)

        try:
            total_amount = product.calculate_price(
                number_of_copies=data.number_of_copies,
                length=data.length,
                width=data.width
            )
        except ValueError as calc_error:
            return 400, {"error": str(calc_error)}

        # Create order
        order = Order.objects.create(
            customer=request.auth,
            product=product,
            number_of_copies=data.number_of_copies,
            size=data.size,
            length=data.length,
            width=data.width,
            other_details=data.other_details,
            payment_method=data.payment_method,
            total_amount=total_amount
        )

        # Send email notifications
        try:
            # Send confirmation to customer
            EmailService.send_order_confirmation(order)

            # Send notification to admin
            EmailService.send_new_order_notification(order, settings.ADMIN_EMAIL)

            # Create admin notification
            AdminNotification.objects.create(
                notification_type='new_order',
                title=f"New Order #{order.id}",
                message=f"Customer: {order.customer.first_name} {order.customer.last_name}\nProduct: {order.product.name}\nAmount: ₦{order.total_amount:,.2f}\nPayment: {order.payment_method}",
                related_id=order.id
            )
        except Exception as email_error:
            print(f"Failed to send email notifications: {email_error}")
            # Don't fail the order creation if email fails

        return 201, order
    except Exception as e:
        return 400, {"error": f"Failed to create order: {str(e)}"}


@router.post("/admin/orders/offline", response={201: OrderDetailSchema, 400: ErrorSchema, 403: ErrorSchema}, auth=jwt_auth)
def create_offline_order_admin(request, data: AdminOfflineOrderCreateSchema):
    """
    Create an offline order record.
    Admin only endpoint.
    """
    if not is_admin(request):
        return 403, {"error": "Admin privileges required"}

    try:
        product = get_object_or_404(Product, id=data.product_id)

        if data.customer_id:
            customer = get_object_or_404(User, id=data.customer_id, user_type='customer')
        else:
            if not data.customer_email or not data.customer_first_name or not data.customer_last_name:
                return 400, {"error": "Customer email, first name, and last name are required for new customers"}

            existing_customer = User.objects.filter(email=data.customer_email).first()
            if existing_customer:
                if existing_customer.user_type != 'customer':
                    return 400, {"error": "Email belongs to an admin account"}
                if data.customer_phone_number and not existing_customer.phone_number:
                    existing_customer.phone_number = data.customer_phone_number
                    existing_customer.save()
                customer = existing_customer
            else:
                base_username = data.customer_email.split('@')[0] or "offline"
                username = base_username
                counter = 1
                while User.objects.filter(username=username).exists():
                    username = f"{base_username}{counter}"
                    counter += 1

                customer = User.objects.create(
                    username=username,
                    email=data.customer_email,
                    first_name=data.customer_first_name,
                    last_name=data.customer_last_name,
                    phone_number=data.customer_phone_number or "",
                    password=make_password(secrets.token_urlsafe(16)),
                    user_type='customer'
                )

        try:
            total_amount = product.calculate_price(
                number_of_copies=data.number_of_copies,
                length=data.length,
                width=data.width
            )
        except ValueError as calc_error:
            return 400, {"error": str(calc_error)}

        order = Order.objects.create(
            customer=customer,
            product=product,
            number_of_copies=data.number_of_copies,
            size=data.size,
            length=data.length,
            width=data.width,
            other_details=data.other_details,
            payment_method=data.payment_method,
            payment_status=data.payment_status or 'paid',
            total_amount=total_amount,
            status=data.status or 'completed'
        )

        return 201, order
    except Exception as e:
        return 400, {"error": f"Failed to create offline order: {str(e)}"}


@router.get("/orders", response={200: List[OrderListSchema], 401: ErrorSchema}, auth=jwt_auth)
def list_orders(request):
    """
    List orders for the authenticated user.
    If admin, show all orders. If customer, show only their orders.
    """
    if is_admin(request):
        orders = Order.objects.select_related('product', 'customer').all()
    else:
        orders = Order.objects.select_related('product').filter(customer=request.auth)

    return 200, orders


@router.get("/orders/{order_id}", response={200: OrderDetailSchema, 403: ErrorSchema, 404: ErrorSchema}, auth=jwt_auth)
def get_order(request, order_id: int):
    """
    Get a single order by ID.
    Customers can only view their own orders.
    """
    order = get_object_or_404(Order.objects.select_related('product', 'customer'), id=order_id)

    # Check permissions - customers can only view their own orders
    if not is_admin(request) and order.customer != request.auth:
        return 403, {"error": "You don't have permission to view this order"}

    return 200, order


@router.patch("/admin/orders/{order_id}", response={200: OrderDetailSchema, 400: ErrorSchema, 403: ErrorSchema, 404: ErrorSchema}, auth=jwt_auth)
def update_order_admin(request, order_id: int, data: OrderUpdateSchema):
    """
    Update order status, payment status, or admin notes.
    Admin only endpoint.
    """
    if not is_admin(request):
        return 403, {"error": "Admin privileges required"}

    order = get_object_or_404(Order.objects.select_related('product', 'customer'), id=order_id)

    try:
        # Track old values for notification
        old_status = order.status
        old_payment_status = order.payment_status

        # Update only provided fields
        update_data = data.dict(exclude_unset=True)

        for field, value in update_data.items():
            setattr(order, field, value)

        order.save()

        # Send email notifications
        try:
            # Payment confirmation notification
            if 'payment_status' in update_data and order.payment_status == 'paid' and old_payment_status != 'paid':
                EmailService.send_payment_confirmation(order)

            # Status update notification
            if 'status' in update_data and order.status != old_status:
                EmailService.send_order_status_update(order, old_status)
        except Exception as email_error:
            print(f"Failed to send email notification: {email_error}")
            # Don't fail the order update if email fails

        return 200, order
    except Exception as e:
        return 400, {"error": f"Failed to update order: {str(e)}"}


@router.post("/orders/{order_id}/payment-proof", response={200: OrderDetailSchema, 400: ErrorSchema, 403: ErrorSchema, 404: ErrorSchema}, auth=jwt_auth)
def upload_payment_proof(request, order_id: int):
    """
    Upload payment proof for an order.
    Customer only endpoint.
    """
    order = get_object_or_404(Order.objects.select_related('product', 'customer'), id=order_id)

    # Check permissions - customers can only upload proof for their own orders
    if order.customer != request.auth:
        return 403, {"error": "You don't have permission to update this order"}

    try:
        # Get the file from request
        if 'payment_proof' in request.FILES:
            order.payment_proof = request.FILES['payment_proof']
            order.save()

            # Create admin notification
            try:
                AdminNotification.objects.create(
                    notification_type='payment_proof',
                    title=f"Payment Proof Uploaded - Order #{order.id}",
                    message=f"Customer: {order.customer.first_name} {order.customer.last_name}\nProduct: {order.product.name}\nAmount: ₦{order.total_amount:,.2f}",
                    related_id=order.id
                )
            except Exception as notif_error:
                print(f"Failed to create admin notification: {notif_error}")

            return 200, order
        else:
            return 400, {"error": "No file provided"}
    except Exception as e:
        return 400, {"error": f"Failed to upload payment proof: {str(e)}"}


@router.post("/orders/{order_id}/dispute", response={200: OrderDetailSchema, 400: ErrorSchema, 403: ErrorSchema, 404: ErrorSchema}, auth=jwt_auth)
def create_dispute(request, order_id: int, reason: str):
    """
    Create a dispute for an order.
    Customer only endpoint - can only dispute delivered or completed orders.
    """
    order = get_object_or_404(Order.objects.select_related('product', 'customer'), id=order_id)

    # Check permissions
    if order.customer != request.auth:
        return 403, {"error": "You don't have permission to dispute this order"}

    # Can only dispute delivered or completed orders
    if order.status not in ['delivered', 'completed']:
        return 400, {"error": "Can only dispute delivered or completed orders"}

    try:
        order.status = 'disputed'
        order.dispute_reason = reason
        order.dispute_resolved = False
        order.save()

        # Send email notification to admin
        try:
            EmailService.send_dispute_notification(order, settings.ADMIN_EMAIL)

            # Create admin notification
            AdminNotification.objects.create(
                notification_type='dispute',
                title=f"Order Dispute - #{order.id}",
                message=f"Customer: {order.customer.first_name} {order.customer.last_name}\nProduct: {order.product.name}\nReason: {reason}",
                related_id=order.id
            )
        except Exception as email_error:
            print(f"Failed to send dispute notification: {email_error}")
            # Don't fail the dispute creation if email fails

        return 200, order
    except Exception as e:
        return 400, {"error": f"Failed to create dispute: {str(e)}"}


@router.post("/admin/orders/{order_id}/resolve-dispute", response={200: OrderDetailSchema, 400: ErrorSchema, 403: ErrorSchema, 404: ErrorSchema}, auth=jwt_auth)
def resolve_dispute(request, order_id: int, resolution: str):
    """
    Resolve a dispute and complete the order.
    Admin only endpoint.
    """
    if not is_admin(request):
        return 403, {"error": "Admin privileges required"}

    order = get_object_or_404(Order.objects.select_related('product', 'customer'), id=order_id)

    try:
        order.dispute_resolved = True
        order.dispute_resolution = resolution
        order.status = 'completed'
        order.save()

        # Send email notification to customer
        try:
            EmailService.send_dispute_resolution(order)
        except Exception as email_error:
            print(f"Failed to send dispute resolution notification: {email_error}")
            # Don't fail the dispute resolution if email fails

        return 200, order
    except Exception as e:
        return 400, {"error": f"Failed to resolve dispute: {str(e)}"}


@router.delete("/admin/orders/{order_id}", response={200: MessageSchema, 403: ErrorSchema, 404: ErrorSchema}, auth=jwt_auth)
def delete_order(request, order_id: int):
    """
    Delete an order.
    Admin only endpoint.
    """
    if not is_admin(request):
        return 403, {"error": "Admin privileges required"}

    order = get_object_or_404(Order, id=order_id)
    order_id_str = f"#{order.id}"
    order.delete()

    return 200, {"message": f"Order {order_id_str} deleted successfully"}


@router.get("/admin/orders", response={200: List[OrderListSchema], 403: ErrorSchema}, auth=jwt_auth)
def list_all_orders_admin(request):
    """
    List all orders with optional filters.
    Admin only endpoint.
    """
    if not is_admin(request):
        return 403, {"error": "Admin privileges required"}

    orders = Order.objects.select_related('product', 'customer').all()
    return 200, orders
