#!/usr/bin/env python
"""
Script to verify upload configuration on production server.
Run this on cPanel to check if everything is set up correctly.
"""

import os
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.conf import settings
from pathlib import Path

print("=" * 60)
print("UPLOAD CONFIGURATION CHECK")
print("=" * 60)

# Check settings
print(f"\n1. UPLOAD_BASE_DIR: {settings.UPLOAD_BASE_DIR}")
print(f"   Type: {type(settings.UPLOAD_BASE_DIR)}")

# Convert to Path
base_dir = Path(settings.UPLOAD_BASE_DIR)
print(f"\n2. Directory exists: {base_dir.exists()}")

if base_dir.exists():
    print(f"   Is directory: {base_dir.is_dir()}")
    print(f"   Is writable: {os.access(base_dir, os.W_OK)}")

    # Check subdirectories
    print(f"\n3. Subdirectories:")
    for subdir in ['products', 'payments', 'orders']:
        subdir_path = base_dir / subdir
        exists = subdir_path.exists()
        writable = os.access(subdir_path, os.W_OK) if exists else False
        print(f"   - {subdir}: exists={exists}, writable={writable}")

        # Create if doesn't exist
        if not exists:
            try:
                subdir_path.mkdir(parents=True, exist_ok=True)
                print(f"     ✓ Created {subdir}")
            except Exception as e:
                print(f"     ✗ Failed to create: {e}")
else:
    print(f"\n   ERROR: Upload directory does not exist!")
    print(f"   Please create it with:")
    print(f"   mkdir -p {base_dir}")
    print(f"   chmod 755 {base_dir}")

print(f"\n4. UPLOAD_PUBLIC_URL: {settings.UPLOAD_PUBLIC_URL}")

print(f"\n5. MAX_UPLOAD_MB: {settings.MAX_UPLOAD_MB}")

# Test ImageService
print(f"\n6. Testing ImageService...")
try:
    from core.image_service import ImageService
    service_base_dir = ImageService.get_upload_base_dir()
    print(f"   ImageService.get_upload_base_dir(): {service_base_dir}")
    print(f"   Match with settings: {str(service_base_dir) == str(base_dir)}")
except Exception as e:
    print(f"   ✗ Error: {e}")

print("\n" + "=" * 60)
print("CHECK COMPLETE")
print("=" * 60)
