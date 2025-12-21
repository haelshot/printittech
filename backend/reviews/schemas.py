"""Django-Ninja schemas for reviews endpoints."""
from ninja import Schema
from typing import Optional
from datetime import datetime


class CustomerInfoSchema(Schema):
    """Schema for customer information in reviews."""
    id: int
    email: str
    first_name: str
    last_name: str


class ReviewCreateSchema(Schema):
    """Schema for creating a review."""
    rating: int
    title: str
    comment: str
    order_id: Optional[int] = None


class ReviewSchema(Schema):
    """Schema for review details."""
    id: int
    customer: CustomerInfoSchema
    rating: int
    title: str
    comment: str
    order_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime


class OrderReviewCreateSchema(Schema):
    """Schema for creating a review for an order."""
    rating: int
    title: str
    comment: str


class ProductReviewSchema(Schema):
    """Schema for product review with customer info."""
    id: int
    customer: CustomerInfoSchema
    rating: int
    title: str
    comment: str
    created_at: datetime
    updated_at: datetime


class OrderReviewCheckSchema(Schema):
    """Schema to check if order has been reviewed."""
    order_id: int
    has_review: bool
    review_id: Optional[int] = None


class PrintMostResponseSchema(Schema):
    """Schema for print most responses."""
    id: int
    response_text: str
    count: int


class PrintMostSuggestionSchema(Schema):
    """Schema for print most suggestions."""
    response_text: str
    count: int


class PrintMostSubmitSchema(Schema):
    """Schema for submitting what customer prints most."""
    response_text: str


class MessageSchema(Schema):
    """Generic message response schema."""
    message: str


class ErrorSchema(Schema):
    """Generic error response schema."""
    error: str
    detail: Optional[str] = None
