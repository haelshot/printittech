from ninja import Router
from .contact_api import router as contact_router
from reviews.api import router as reviews_router

router = Router()


@router.get("/")
def root(request):
    return {
        "message": "Welcome to Get-It Print API",
        "version": "1.0.0"
    }


# Include contact router
router.add_router("", contact_router)

# Include reviews router
router.add_router("", reviews_router)
