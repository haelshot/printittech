"""
Email service using SMTP for notifications and OTP verification.
Supports both Django's email backend and direct SMTP for flexibility.
"""
import smtplib
import secrets
import random
from email.message import EmailMessage
from django.conf import settings
from datetime import datetime


class EmailService:
    """Email service for sending notifications via SMTP."""

    @staticmethod
    def send_email(to_email, subject, text_content, html_content=None):
        """
        Send email using SMTP configuration from settings.

        Args:
            to_email: Recipient email address or list of addresses
            subject: Email subject
            text_content: Plain text content
            html_content: HTML content (optional)

        Returns:
            bool: True if sent successfully, False otherwise
        """
        try:
            msg = EmailMessage()
            msg["From"] = f"GET-IT PRINT <{settings.SMTP_USERNAME}>"
            msg["To"] = to_email if isinstance(to_email, str) else ", ".join(to_email)
            msg["Subject"] = subject

            if html_content:
                msg.set_content(text_content)
                msg.add_alternative(html_content, subtype='html')
            else:
                msg.set_content(text_content)

            with smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT) as smtp:
                smtp.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
                smtp.send_message(msg)

            return True
        except Exception as e:
            print(f"Error sending email: {e}")
            return False

    @staticmethod
    def generate_otp():
        """Generate a 6-digit OTP."""
        return ''.join([str(random.randint(0, 9)) for _ in range(6)])

    @staticmethod
    def send_otp_email(user, otp):
        """
        Send OTP email for password reset.

        Args:
            user: User object
            otp: 6-digit OTP code

        Returns:
            bool: True if sent successfully
        """
        subject = "Password Reset OTP - GET-IT PRINT"

        text_content = f"""
Hello {user.first_name},

Your password reset OTP is: {otp}

This OTP will expire in 10 minutes.

If you didn't request a password reset, please ignore this email and secure your account.

Best regards,
The GET-IT PRINT Team
        """

        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #C4161C; margin: 0;">GET-IT PRINT</h1>
                    </div>

                    <h2 style="color: #121212;">Password Reset OTP</h2>
                    <p>Hello {user.first_name},</p>
                    <p>Your password reset OTP is:</p>

                    <div style="background-color: #f5f5f5; padding: 20px; text-align: center; margin: 30px 0; border-radius: 8px;">
                        <h1 style="color: #C4161C; margin: 0; font-size: 36px; letter-spacing: 8px;">{otp}</h1>
                    </div>

                    <p style="color: #666; font-size: 14px;">This OTP will expire in 10 minutes.</p>
                    <p style="color: #666; font-size: 14px;">
                        If you didn't request a password reset, please ignore this email and secure your account.
                    </p>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px;">
                        Best regards,<br>
                        The GET-IT PRINT Team
                    </p>
                </div>
            </body>
        </html>
        """

        return EmailService.send_email(user.email, subject, text_content, html_content)

    @staticmethod
    def send_new_order_notification(order, admin_email):
        """
        Send notification to admin when a new order is placed.

        Args:
            order: Order object
            admin_email: Admin email address

        Returns:
            bool: True if sent successfully
        """
        subject = f"New Order #{order.id} - GET-IT PRINT"

        text_content = f"""
New Order Received!

Order ID: #{order.id}
Customer: {order.customer.first_name} {order.customer.last_name}
Email: {order.customer.email}
Product: {order.product.name}
Quantity: {order.number_of_copies} copies
Total Amount: ₦{order.total_amount:,.2f}
Payment Method: {order.get_payment_method_display()}
Order Date: {order.created_at.strftime('%B %d, %Y at %I:%M %p')}

Login to the admin dashboard to manage this order.

Best regards,
GET-IT PRINT System
        """

        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #C4161C; margin: 0;">GET-IT PRINT</h1>
                    </div>

                    <div style="background-color: #D1FAE5; border-left: 4px solid #10B981; padding: 15px; margin-bottom: 20px;">
                        <h2 style="color: #065F46; margin: 0;">New Order Received!</h2>
                    </div>

                    <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                        <h3 style="margin-top: 0; color: #121212;">Order Details</h3>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Order ID:</td>
                                <td style="padding: 8px 0;">#{order.id}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Customer:</td>
                                <td style="padding: 8px 0;">{order.customer.first_name} {order.customer.last_name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Email:</td>
                                <td style="padding: 8px 0;">{order.customer.email}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Product:</td>
                                <td style="padding: 8px 0;">{order.product.name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Quantity:</td>
                                <td style="padding: 8px 0;">{order.number_of_copies} copies</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Total Amount:</td>
                                <td style="padding: 8px 0; color: #C4161C; font-weight: bold;">₦{order.total_amount:,.2f}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Payment Method:</td>
                                <td style="padding: 8px 0;">{order.get_payment_method_display()}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Order Date:</td>
                                <td style="padding: 8px 0;">{order.created_at.strftime('%B %d, %Y at %I:%M %p')}</td>
                            </tr>
                        </table>
                    </div>

                    <p>Login to the admin dashboard to manage this order.</p>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px;">
                        This is an automated notification from GET-IT PRINT System
                    </p>
                </div>
            </body>
        </html>
        """

        return EmailService.send_email(admin_email, subject, text_content, html_content)

    @staticmethod
    def send_order_confirmation(order):
        """
        Send order confirmation to customer.

        Args:
            order: Order object

        Returns:
            bool: True if sent successfully
        """
        subject = f"Order Confirmation #{order.id} - GET-IT PRINT"

        text_content = f"""
Hello {order.customer.first_name},

Thank you for your order!

Order ID: #{order.id}
Product: {order.product.name}
Quantity: {order.number_of_copies} copies
Total Amount: ₦{order.total_amount:,.2f}
Payment Method: {order.get_payment_method_display()}
Order Date: {order.created_at.strftime('%B %d, %Y at %I:%M %p')}

We'll notify you when your order status changes.

Best regards,
The GET-IT PRINT Team
        """

        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #C4161C; margin: 0;">GET-IT PRINT</h1>
                    </div>

                    <h2 style="color: #121212;">Order Confirmation</h2>
                    <p>Hello {order.customer.first_name},</p>
                    <p>Thank you for your order! We've received it and will process it shortly.</p>

                    <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0; color: #121212;">Order Details</h3>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Order ID:</td>
                                <td style="padding: 8px 0;">#{order.id}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Product:</td>
                                <td style="padding: 8px 0;">{order.product.name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Quantity:</td>
                                <td style="padding: 8px 0;">{order.number_of_copies} copies</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Total Amount:</td>
                                <td style="padding: 8px 0; color: #C4161C; font-weight: bold;">₦{order.total_amount:,.2f}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Payment Method:</td>
                                <td style="padding: 8px 0;">{order.get_payment_method_display()}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Order Date:</td>
                                <td style="padding: 8px 0;">{order.created_at.strftime('%B %d, %Y at %I:%M %p')}</td>
                            </tr>
                        </table>
                    </div>

                    <p>We'll notify you when your order status changes.</p>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px;">
                        Best regards,<br>
                        The GET-IT PRINT Team
                    </p>
                </div>
            </body>
        </html>
        """

        return EmailService.send_email(order.customer.email, subject, text_content, html_content)

    @staticmethod
    def send_payment_confirmation(order):
        """
        Send payment confirmation to customer when admin confirms payment.

        Args:
            order: Order object

        Returns:
            bool: True if sent successfully
        """
        subject = f"Payment Confirmed - Order #{order.id}"

        text_content = f"""
Hello {order.customer.first_name},

Good news! Your payment has been confirmed.

Order ID: #{order.id}
Product: {order.product.name}
Amount Paid: ₦{order.total_amount:,.2f}

Your order is now being processed. We'll notify you of any updates.

Best regards,
The GET-IT PRINT Team
        """

        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #C4161C; margin: 0;">GET-IT PRINT</h1>
                    </div>

                    <div style="background-color: #D1FAE5; border-left: 4px solid #10B981; padding: 15px; margin-bottom: 20px;">
                        <h2 style="color: #065F46; margin: 0;">Payment Confirmed!</h2>
                    </div>

                    <p>Hello {order.customer.first_name},</p>
                    <p>Good news! Your payment has been confirmed.</p>

                    <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Order ID:</td>
                                <td style="padding: 8px 0;">#{order.id}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Product:</td>
                                <td style="padding: 8px 0;">{order.product.name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Amount Paid:</td>
                                <td style="padding: 8px 0; color: #10B981; font-weight: bold;">₦{order.total_amount:,.2f}</td>
                            </tr>
                        </table>
                    </div>

                    <p>Your order is now being processed. We'll notify you of any updates.</p>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px;">
                        Best regards,<br>
                        The GET-IT PRINT Team
                    </p>
                </div>
            </body>
        </html>
        """

        return EmailService.send_email(order.customer.email, subject, text_content, html_content)

    @staticmethod
    def send_order_status_update(order, old_status):
        """
        Send notification when order status changes.

        Args:
            order: Order object
            old_status: Previous status

        Returns:
            bool: True if sent successfully
        """
        status_messages = {
            'confirmed': 'Your order has been confirmed and will be processed soon.',
            'in_progress': 'Your order is currently being processed.',
            'delivered': 'Your order has been delivered! We hope you enjoy your product.',
            'completed': 'Your order has been completed. Thank you for your business!',
            'cancelled': 'Your order has been cancelled. If you have questions, please contact us.'
        }

        message = status_messages.get(order.status, 'Your order status has been updated.')

        subject = f"Order Status Update - Order #{order.id}"

        text_content = f"""
Hello {order.customer.first_name},

Your order status has been updated.

Order ID: #{order.id}
Product: {order.product.name}
New Status: {order.get_status_display()}

{message}

Best regards,
The GET-IT PRINT Team
        """

        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #C4161C; margin: 0;">GET-IT PRINT</h1>
                    </div>

                    <h2 style="color: #121212;">Order Status Update</h2>
                    <p>Hello {order.customer.first_name},</p>

                    <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Order ID:</td>
                                <td style="padding: 8px 0;">#{order.id}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Product:</td>
                                <td style="padding: 8px 0;">{order.product.name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">New Status:</td>
                                <td style="padding: 8px 0; color: #C4161C; font-weight: bold;">{order.get_status_display()}</td>
                            </tr>
                        </table>
                    </div>

                    <p>{message}</p>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px;">
                        Best regards,<br>
                        The GET-IT PRINT Team
                    </p>
                </div>
            </body>
        </html>
        """

        return EmailService.send_email(order.customer.email, subject, text_content, html_content)

    @staticmethod
    def send_dispute_notification(order, admin_email):
        """
        Send notification to admin when customer creates a dispute.

        Args:
            order: Order object
            admin_email: Admin email address

        Returns:
            bool: True if sent successfully
        """
        subject = f"Order Dispute - Order #{order.id}"

        text_content = f"""
Order Dispute Created

Order ID: #{order.id}
Customer: {order.customer.first_name} {order.customer.last_name}
Email: {order.customer.email}
Product: {order.product.name}

Dispute Reason:
{order.dispute_reason}

Please login to the admin dashboard to review and resolve this dispute.

Best regards,
GET-IT PRINT System
        """

        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #C4161C; margin: 0;">GET-IT PRINT</h1>
                    </div>

                    <div style="background-color: #FEE2E2; border-left: 4px solid #EF4444; padding: 15px; margin-bottom: 20px;">
                        <h2 style="color: #991B1B; margin: 0;">Order Dispute Created</h2>
                    </div>

                    <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                        <h3 style="margin-top: 0; color: #121212;">Order Details</h3>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Order ID:</td>
                                <td style="padding: 8px 0;">#{order.id}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Customer:</td>
                                <td style="padding: 8px 0;">{order.customer.first_name} {order.customer.last_name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Email:</td>
                                <td style="padding: 8px 0;">{order.customer.email}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Product:</td>
                                <td style="padding: 8px 0;">{order.product.name}</td>
                            </tr>
                        </table>
                    </div>

                    <div style="background-color: #FEF3C7; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                        <h3 style="margin-top: 0; color: #92400E;">Dispute Reason:</h3>
                        <p style="margin: 0; color: #78350F;">{order.dispute_reason}</p>
                    </div>

                    <p>Please login to the admin dashboard to review and resolve this dispute.</p>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px;">
                        This is an automated notification from GET-IT PRINT System
                    </p>
                </div>
            </body>
        </html>
        """

        return EmailService.send_email(admin_email, subject, text_content, html_content)

    @staticmethod
    def send_dispute_resolution(order):
        """
        Send notification to customer when dispute is resolved.

        Args:
            order: Order object

        Returns:
            bool: True if sent successfully
        """
        subject = f"Dispute Resolved - Order #{order.id}"

        text_content = f"""
Hello {order.customer.first_name},

Your dispute for Order #{order.id} has been resolved.

Resolution:
{order.dispute_resolution}

If you have any further questions, please don't hesitate to contact us.

Best regards,
The GET-IT PRINT Team
        """

        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #C4161C; margin: 0;">GET-IT PRINT</h1>
                    </div>

                    <h2 style="color: #121212;">Dispute Resolved</h2>
                    <p>Hello {order.customer.first_name},</p>
                    <p>Your dispute for Order #{order.id} has been resolved.</p>

                    <div style="background-color: #D1FAE5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0; color: #065F46;">Resolution:</h3>
                        <p style="margin: 0; color: #047857;">{order.dispute_resolution}</p>
                    </div>

                    <p>If you have any further questions, please don't hesitate to contact us.</p>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px;">
                        Best regards,<br>
                        The GET-IT PRINT Team
                    </p>
                </div>
            </body>
        </html>
        """

        return EmailService.send_email(order.customer.email, subject, text_content, html_content)
