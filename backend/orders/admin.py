from django.contrib import admin
from .models import Order


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer', 'product', 'number_of_copies', 'total_amount', 'status', 'payment_status', 'created_at')
    list_filter = ('status', 'payment_status', 'payment_method', 'created_at')
    search_fields = ('customer__email', 'product__name', 'id')
    readonly_fields = ('created_at', 'updated_at')
    fieldsets = (
        ('Order Information', {
            'fields': ('customer', 'product', 'number_of_copies', 'size', 'other_details')
        }),
        ('Delivery', {
            'fields': ('delivery_address',)
        }),
        ('Payment', {
            'fields': ('payment_method', 'payment_status', 'payment_proof', 'total_amount')
        }),
        ('Status', {
            'fields': ('status', 'admin_notes')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
