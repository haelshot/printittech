"""Order API schemas using Ninja Schema."""
from ninja import Schema
from datetime import datetime
from typing import Optional
from decimal import Decimal


class OrderCreateSchema(Schema):
    product_id: int
    number_of_copies: int
    size: Optional[str] = ""
    length: Optional[Decimal] = None
    width: Optional[Decimal] = None
    other_details: Optional[str] = ""
    payment_method: str
    total_amount: Optional[Decimal] = None


class AdminOfflineOrderCreateSchema(Schema):
    product_id: int
    customer_id: Optional[int] = None
    customer_email: Optional[str] = None
    customer_first_name: Optional[str] = None
    customer_last_name: Optional[str] = None
    customer_phone_number: Optional[str] = None
    number_of_copies: int
    size: Optional[str] = ""
    length: Optional[Decimal] = None
    width: Optional[Decimal] = None
    other_details: Optional[str] = ""
    payment_method: str
    payment_status: Optional[str] = "paid"
    status: Optional[str] = "completed"


class OrderUpdateSchema(Schema):
    status: Optional[str] = None
    payment_status: Optional[str] = None
    admin_notes: Optional[str] = None


class ProductInfoSchema(Schema):
    id: int
    name: str
    category: str
    base_price: str

    @staticmethod
    def resolve_base_price(obj):
        return f"₦{obj.base_price:,.2f}"


class CustomerInfoSchema(Schema):
    id: int
    email: str
    first_name: str
    last_name: str


class OrderListSchema(Schema):
    id: int
    customer: CustomerInfoSchema
    product: ProductInfoSchema
    number_of_copies: int
    size: str
    length: Optional[Decimal] = None
    width: Optional[Decimal] = None
    total_amount: str
    status: str
    payment_status: str
    payment_method: str
    payment_proof: Optional[str] = None
    created_at: datetime
    dispute_reason: str
    dispute_resolved: bool
    dispute_resolution: str

    @staticmethod
    def resolve_total_amount(obj):
        return f"₦{obj.total_amount:,.2f}"

    @staticmethod
    def resolve_payment_proof(obj):
        # Check for new Image model records
        from core.models import Image
        image = Image.objects.filter(owner_type='payment', owner_id=obj.id).first()
        if image:
            return image.get_public_url()
        # Fallback to old payment_proof field if exists
        if obj.payment_proof:
            return obj.payment_proof.url
        return None


class OrderDetailSchema(Schema):
    id: int
    customer: CustomerInfoSchema
    product: ProductInfoSchema
    number_of_copies: int
    size: str
    length: Optional[Decimal] = None
    width: Optional[Decimal] = None
    other_details: str
    delivery_address: str
    payment_method: str
    payment_status: str
    payment_proof: Optional[str] = None
    total_amount: str
    status: str
    admin_notes: str
    created_at: datetime
    updated_at: datetime
    dispute_reason: str
    dispute_resolved: bool
    dispute_resolution: str

    @staticmethod
    def resolve_total_amount(obj):
        return f"₦{obj.total_amount:,.2f}"

    @staticmethod
    def resolve_payment_proof(obj):
        # Check for new Image model records
        from core.models import Image
        image = Image.objects.filter(owner_type='payment', owner_id=obj.id).first()
        if image:
            return image.get_public_url()
        # Fallback to old payment_proof field if exists
        if obj.payment_proof:
            return obj.payment_proof.url
        return None


class MessageSchema(Schema):
    message: str


class ErrorSchema(Schema):
    error: str
