"""Email utilities for password reset and notifications."""
import secrets
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string


def generate_reset_token():
    """
    Generate a secure random token for password reset.
    Returns a 32-character hexadecimal string.
    """
    return secrets.token_urlsafe(32)


def send_password_reset_email(user, token):
    """
    Send password reset email to user with reset link.

    Args:
        user: User object
        token: Password reset token

    Returns:
        Number of successfully sent emails (0 or 1)
    """
    reset_url = f"{settings.FRONTEND_URL}/password-reset-confirm?token={token}"

    subject = "Reset Your Password - GET-IT PRINT"

    message = f"""
Hello {user.first_name},

We received a request to reset your password for your GET-IT PRINT account.

Click the link below to reset your password:
{reset_url}

This link will expire in 24 hours.

If you didn't request a password reset, please ignore this email.

Best regards,
The GET-IT PRINT Team
    """

    html_message = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #C4161C;">Reset Your Password</h2>
                <p>Hello {user.first_name},</p>
                <p>We received a request to reset your password for your GET-IT PRINT account.</p>
                <p>Click the button below to reset your password:</p>
                <p style="margin: 30px 0;">
                    <a href="{reset_url}"
                       style="background-color: #C4161C; color: white; padding: 12px 30px;
                              text-decoration: none; border-radius: 5px; display: inline-block;">
                        Reset Password
                    </a>
                </p>
                <p>Or copy and paste this link into your browser:</p>
                <p style="color: #666; word-break: break-all;">{reset_url}</p>
                <p style="color: #666; font-size: 14px;">This link will expire in 24 hours.</p>
                <p style="color: #666; font-size: 14px;">
                    If you didn't request a password reset, please ignore this email.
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

    try:
        sent = send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=False,
        )
        return sent
    except Exception as e:
        print(f"Error sending password reset email: {e}")
        return 0
