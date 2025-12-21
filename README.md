# Get-It Print

An ecommerce service for print jobs where customers describe *what they want done* (not which machine), upload files, get instant quotes/estimates, approve proofs, pay, and leave reviews.

## Tech Stack

- **Backend**: Django 5.0 + Django-Ninja (REST API)
- **Frontend**: React 18 + Vite
- **Database**: PostgreSQL
- **State Management**: Zustand + React Query
- **Payment**: Stripe
- **Deployment**: cPanel-optimized (no Redis/Celery required)

## Project Structure

```
printittech/
├── backend/              # Django backend
│   ├── config/          # Django settings
│   ├── users/           # User authentication & profiles
│   ├── services/        # Print service templates
│   ├── orders/          # Order management
│   ├── reviews/         # Customer reviews
│   ├── polls/           # Feature request polls
│   └── core/            # Shared utilities
├── frontend/            # React frontend
│   └── src/
│       ├── components/  # Reusable components
│       ├── pages/       # Page components
│       ├── services/    # API services
│       ├── hooks/       # Custom hooks
│       ├── store/       # State management
│       └── utils/       # Utilities
└── README.md

```

## Quick Start

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create and activate virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Setup PostgreSQL database:
```bash
# Create database
createdb printittech_db

# Or using psql
psql -U postgres -c "CREATE DATABASE printittech_db;"
```

5. Create `.env` file from example and update database credentials:
```bash
cp .env.example .env
# Edit .env with your PostgreSQL credentials
```

6. Run migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

7. Create superuser:
```bash
python manage.py createsuperuser
```

8. Start development server:
```bash
python manage.py runserver
```

Backend API will be available at: <http://localhost:8000/api>

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Start development server:
```bash
npm run dev
```

Frontend will be available at: http://localhost:5173

## API Documentation

Once the backend is running, visit:
- API Docs: http://localhost:8000/api/docs
- Admin Panel: http://localhost:8000/admin

---

# Product Vision & Features

---

# Core principles

* Users choose *task/outcome* (e.g., “A2 poster, glossy, lamination, 300 DPI”), not machines.
* File-safe uploads and automatic basic validation (dimensions, DPI, format).
* Fast, simple order flow for repeat customers; guided for first-timers.
* Admin controls for inventory (machines/capacity), pricing rules, proofs & schedules.

---

# MVP feature list (prioritized)

## Must-have (MVP)

1. **Authentication**

   * Email/password, password reset, persistent sessions (JWT or secure cookies).
   * Optional social sign-in later (Google, Apple).
   * Guest checkout support.

2. **Service catalog (task-based)**

   * Services as *templates*: e.g. Poster A2, Vinyl Sticker, Lamination, Print-and-cut sticker.
   * Each template has configurable options (size, material, finish, quantity, rush).
   * Display examples, recommended specs (resolution, bleed).

3. **Order placement flow**

   * Stepper UI: Select service template → configure options → upload files → preview/validate → pricing → checkout.
   * Upload multiple files per order item.
   * File validations: allowed types (pdf, eps, ai, png, jpg, tif), max size, resolution check; show warnings.

4. **Pricing & quoting engine**

   * Rule-based pricing: base price + per-area or per-sheet + options (lamination, cutting, rush).
   * Quantity breaks, discounts, VAT/tax rules.
   * Instant quote in the UI.

5. **Checkout & payments**

   * Payment provider integration (cards, local options). (Implement provider choice later.)
   * Order invoice & receipts.

6. **Order management (customer)**

   * Order status (received → in production → proof ready → completed → shipped/picked up).
   * Upload additional assets or replace files pre-production.

7. **Proofs & approvals**

   * Admin can upload a proof (PDF/JPG). Customer approves/rejects with comments.
   * Track version history.

8. **Admin dashboard**

   * View orders, change statuses, assign jobs to machines/stations, manage pricing templates, see capacity.

9. **Customer reviews**

   * After order completion: prompt review + rating (1–5) and optional photo.
   * Moderation for reviews.

10. **Polls / feature requests**

    * A simple poll module where customers can vote *what machines/features they want* (or request new services).
    * Admin can create polls with options and an open/close date.

