# Development Guide

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js 20+
- PostgreSQL (for production)
- Redis (for Celery tasks)

### Initial Setup

1. Clone the repository and navigate to the project directory
2. Follow the setup instructions in the main README.md

## Development Workflow

### Backend Development

#### Running the Development Server

```bash
cd backend
source venv/bin/activate
python manage.py runserver
```

#### Running Migrations

```bash
# Create new migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Show migration status
python manage.py showmigrations
```

#### Creating API Endpoints with Django-Ninja

Django-Ninja provides a fast, modern way to build APIs. Example:

```python
# In your app's api.py
from ninja import Router
from ninja.security import HttpBearer
from .models import YourModel
from .schemas import YourSchema

router = Router()

@router.get("/items", response=list[YourSchema])
def list_items(request):
    return YourModel.objects.all()

@router.post("/items")
def create_item(request, data: YourSchema):
    item = YourModel.objects.create(**data.dict())
    return {"id": item.id}
```

Then register the router in `config/urls.py`:

```python
from your_app.api import router as your_app_router

api.add_router("/your-app/", your_app_router)
```

#### Testing

```bash
# Run all tests
python manage.py test

# Run tests for specific app
python manage.py test users

# Run with coverage
coverage run --source='.' manage.py test
coverage report
```

### Frontend Development

#### Running the Development Server

```bash
cd frontend
npm run dev
```

#### Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page-level components
├── services/      # API service functions
├── hooks/         # Custom React hooks
├── store/         # State management (Zustand)
└── utils/         # Helper functions
```

#### Making API Calls

Use the pre-configured API service:

```javascript
import { apiService } from '../services/api';

// Example: Fetching services
const { data } = await apiService.services.list();

// Example: Creating an order
const response = await apiService.orders.create(orderData);
```

#### Using React Query

```javascript
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiService } from '../services/api';

function MyComponent() {
  // Fetch data
  const { data, isLoading, error } = useQuery({
    queryKey: ['services'],
    queryFn: () => apiService.services.list(),
  });

  // Mutate data
  const mutation = useMutation({
    mutationFn: (newOrder) => apiService.orders.create(newOrder),
    onSuccess: () => {
      // Refetch or update cache
    },
  });

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {error && <p>Error: {error.message}</p>}
      {data && <div>{/* Render data */}</div>}
    </div>
  );
}
```

#### Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint
```

## Database Management

### PostgreSQL Setup (Production)

1. Install PostgreSQL
2. Create database:

```bash
createdb printittech_db
```

3. Update backend/.env:

```env
DB_ENGINE=django.db.backends.postgresql
DB_NAME=printittech_db
DB_USER=your_username
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432
```

4. Update settings.py to use PostgreSQL:

```python
DATABASES = {
    'default': {
        'ENGINE': os.getenv('DB_ENGINE', 'django.db.backends.sqlite3'),
        'NAME': os.getenv('DB_NAME', BASE_DIR / 'db.sqlite3'),
        'USER': os.getenv('DB_USER', ''),
        'PASSWORD': os.getenv('DB_PASSWORD', ''),
        'HOST': os.getenv('DB_HOST', ''),
        'PORT': os.getenv('DB_PORT', ''),
    }
}
```

## Celery & Background Tasks

### Starting Celery Worker

```bash
cd backend
celery -A config worker -l info
```

### Starting Celery Beat (Scheduled Tasks)

```bash
celery -A config beat -l info
```

### Creating Tasks

```python
# In your app's tasks.py
from celery import shared_task

@shared_task
def process_order_proof(order_id):
    # Your task logic here
    pass
```

## Payment Integration

### Stripe Setup

1. Get API keys from Stripe Dashboard
2. Add to backend/.env:

```env
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

3. Test webhook locally with Stripe CLI:

```bash
stripe listen --forward-to localhost:8000/api/payments/webhook
```

## Common Tasks

### Adding a New Django App

```bash
cd backend
python manage.py startapp app_name
```

Then add to `INSTALLED_APPS` in settings.py

### Adding New Python Dependencies

```bash
pip install package_name
pip freeze > requirements.txt
```

### Adding New Frontend Dependencies

```bash
cd frontend
npm install package_name
```

## Debugging

### Backend Debugging

- Use Django Debug Toolbar (install if needed)
- Check logs: `python manage.py runserver` output
- Use Python debugger: `import pdb; pdb.set_trace()`

### Frontend Debugging

- React DevTools browser extension
- Check browser console
- Use `console.log()` or browser debugger

## Code Style

### Backend

- Follow PEP 8
- Use Black for formatting: `black .`
- Use flake8 for linting: `flake8 .`

### Frontend

- Follow Airbnb JavaScript Style Guide
- Use ESLint: `npm run lint`
- Use Prettier for formatting: `npm run format`

## Git Workflow

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -m "Add feature"`
3. Push to remote: `git push origin feature/your-feature`
4. Create pull request
5. After review, merge to main

## Deployment

### Backend Deployment

1. Set DEBUG=False in production
2. Set proper ALLOWED_HOSTS
3. Use environment variables for secrets
4. Collect static files: `python manage.py collectstatic`
5. Use gunicorn or uwsgi for production server

### Frontend Deployment

1. Build production bundle: `npm run build`
2. Serve from `dist/` directory
3. Configure environment variables

## Troubleshooting

### Common Issues

**Port already in use:**

```bash
# Find and kill process
lsof -ti:8000 | xargs kill -9  # Backend
lsof -ti:5173 | xargs kill -9  # Frontend
```

**Migration conflicts:**

```bash
python manage.py migrate --fake app_name migration_name
```

**Node modules issues:**

```bash
rm -rf node_modules package-lock.json
npm install
```

## Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Django-Ninja Documentation](https://django-ninja.rest-framework.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [React Query Documentation](https://tanstack.com/query/latest)
