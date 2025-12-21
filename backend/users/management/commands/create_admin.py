"""Django management command to create default admin user."""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

User = get_user_model()


class Command(BaseCommand):
    help = 'Create default admin user if it does not exist'

    def handle(self, *args, **options):
        """Create admin user with username 'admin' and password 'admin'."""
        admin_email = 'admin@get-itprint.com'
        admin_username = 'admin'
        admin_password = 'admin'

        # Check if admin user already exists
        if User.objects.filter(username=admin_username).exists():
            self.stdout.write(
                self.style.WARNING('Admin user already exists')
            )
            return

        # Create admin user
        try:
            admin_user = User.objects.create_user(
                username=admin_username,
                email=admin_email,
                password=admin_password,
                first_name='Admin',
                last_name='User',
                user_type='admin',
                is_staff=True,
                is_superuser=True
            )

            self.stdout.write(
                self.style.SUCCESS(
                    f'Successfully created admin user:\n'
                    f'  Username: {admin_username}\n'
                    f'  Password: {admin_password}\n'
                    f'  Email: {admin_email}\n'
                    f'  ⚠️  Please change the password after first login!'
                )
            )
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'Error creating admin user: {e}')
            )
