"""Contact form API endpoint using Django-Ninja."""
from ninja import Router, Schema
from django.conf import settings
from core.email_service import EmailService
from core.models import AdminNotification

router = Router()


class ContactFormSchema(Schema):
    """Schema for contact form submission."""
    name: str
    email: str
    phone: str
    message: str


class MessageResponseSchema(Schema):
    """Generic message response."""
    message: str


class ErrorResponseSchema(Schema):
    """Generic error response."""
    error: str


@router.post("/contact", response={200: MessageResponseSchema, 400: ErrorResponseSchema})
def submit_contact_form(request, data: ContactFormSchema):
    """
    Submit contact form and send email to admin.
    Public endpoint - no authentication required.
    """
    try:
        # Send email to admin
        subject = f"New Contact Form Submission from {data.name}"

        text_content = f"""
New Contact Form Submission

Name: {data.name}
Email: {data.email}
Phone: {data.phone}

Message:
{data.message}

---
This is an automated message from GET-IT PRINT contact form.
        """

        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="text-align: center; margin-bottom: 30px;">
                        <h1 style="color: #C4161C; margin: 0;">GET-IT PRINT</h1>
                    </div>

                    <div style="background-color: #D1FAE5; border-left: 4px solid #10B981; padding: 15px; margin-bottom: 20px;">
                        <h2 style="color: #065F46; margin: 0;">New Contact Form Submission</h2>
                    </div>

                    <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                        <h3 style="margin-top: 0; color: #121212;">Contact Details</h3>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Name:</td>
                                <td style="padding: 8px 0;">{data.name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Email:</td>
                                <td style="padding: 8px 0;">{data.email}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; font-weight: bold;">Phone:</td>
                                <td style="padding: 8px 0;">{data.phone}</td>
                            </tr>
                        </table>
                    </div>

                    <div style="background-color: #FEF3C7; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                        <h3 style="margin-top: 0; color: #92400E;">Message:</h3>
                        <p style="margin: 0; color: #78350F; white-space: pre-wrap;">{data.message}</p>
                    </div>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                    <p style="color: #999; font-size: 12px;">
                        This is an automated message from GET-IT PRINT contact form.
                    </p>
                </div>
            </body>
        </html>
        """

        # Send email
        success = EmailService.send_email(
            settings.ADMIN_EMAIL,
            subject,
            text_content,
            html_content
        )

        # Create admin notification
        try:
            AdminNotification.objects.create(
                notification_type='contact',
                title=f"New Contact from {data.name}",
                message=f"Email: {data.email}\nPhone: {data.phone}\n\nMessage: {data.message}"
            )
        except Exception as e:
            print(f"Failed to create admin notification: {e}")

        if success:
            return 200, {"message": "Thank you for contacting us! We'll get back to you soon."}
        else:
            return 400, {"error": "Failed to send message. Please try again later."}

    except Exception as e:
        print(f"Contact form submission error: {e}")
        return 400, {"error": "Failed to send message. Please try again later."}
