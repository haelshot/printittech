"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from ninja import NinjaAPI
from users.api import router as auth_router
from services.api import router as products_router
from orders.api import router as orders_router
from reviews.api import router as reviews_router
from core.contact_api import router as contact_router
from core.notifications_api import router as notifications_router
from core.image_api import router as image_router

# Create Ninja API instance
api = NinjaAPI(
    title="Get-It Print API",
    version="1.0.0",
    description="API for Get-It Print ecommerce platform"
)

# API Health check
@api.get("/health")
def health_check(request):
    return {"status": "healthy"}

# Add authentication router
api.add_router("/auth", auth_router, tags=["Authentication"])

# Add products router
api.add_router("", products_router, tags=["Products"])

# Add orders router
api.add_router("", orders_router, tags=["Orders"])

# Add reviews router
api.add_router("", reviews_router, tags=["Reviews"])

# Add contact router
api.add_router("", contact_router, tags=["Contact"])

# Add notifications router
api.add_router("/admin", notifications_router, tags=["Admin Notifications"])

# Add image upload router
api.add_router("", image_router, tags=["Images"])

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', api.urls),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
