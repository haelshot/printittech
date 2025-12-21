# Local Development Setup

Complete guide for setting up the Get-It Print project on your local machine.

## Prerequisites

Ensure you have the following installed:

- **Python 3.12+** - [Download Python](https://www.python.org/downloads/)
- **Node.js 20+** - [Download Node.js](https://nodejs.org/)
- **PostgreSQL 14+** - [Download PostgreSQL](https://www.postgresql.org/download/)
- **Git** - [Download Git](https://git-scm.com/downloads/)

### Verify Installation

```bash
python3 --version  # Should show 3.12 or higher
node --version     # Should show v20 or higher
npm --version      # Should show 10 or higher
psql --version     # Should show 14 or higher
```

---

## Step 1: Clone the Repository

```bash
git clone <your-repo-url>
cd printittech
```

---

## Step 2: Setup PostgreSQL Database

### On macOS (using Homebrew):

```bash
# Start PostgreSQL service
brew services start postgresql@14

# Create database
createdb printittech_db

# Create user (optional, or use default postgres user)
psql postgres -c "CREATE USER printit_user WITH PASSWORD 'your_password';"
psql postgres -c "GRANT ALL PRIVILEGES ON DATABASE printittech_db TO printit_user;"
```

### On Ubuntu/Debian:

```bash
# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Switch to postgres user and create database
sudo -u postgres psql

# In psql prompt:
CREATE DATABASE printittech_db;
CREATE USER printit_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE printittech_db TO printit_user;
\q
```

### On Windows:

```bash
# Open Command Prompt as Administrator
# PostgreSQL should be running as a service

# Create database using psql
psql -U postgres

# In psql prompt:
CREATE DATABASE printittech_db;
CREATE USER printit_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE printittech_db TO printit_user;
\q
```

### Verify Database

```bash
psql -U postgres -d printittech_db -c "SELECT version();"
```

---

## Step 3: Setup Backend (Django)

### Navigate to backend directory:

```bash
cd backend
```

### Create virtual environment:

```bash
python3 -m venv venv
```

### Activate virtual environment:

**On macOS/Linux:**
```bash
source venv/bin/activate
```

**On Windows:**
```bash
venv\Scripts\activate
```

### Install dependencies:

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

### Create environment file:

```bash
cp .env.example .env
```

### Edit `.env` file with your settings:

```env
# Django Settings
SECRET_KEY=your-super-secret-key-generate-one
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (PostgreSQL)
DB_NAME=printittech_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432

# CORS Settings
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# JWT Settings
JWT_SECRET_KEY=another-secret-key

# Stripe Payment (get keys from https://dashboard.stripe.com/test/apikeys)
STRIPE_PUBLIC_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

**Generate Secret Keys:**

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

### Run migrations:

```bash
python manage.py makemigrations
python manage.py migrate
```

Expected output:
```
Operations to perform:
  Apply all migrations: admin, auth, contenttypes, sessions, users
Running migrations:
  Applying contenttypes.0001_initial... OK
  Applying auth.0001_initial... OK
  ...
  Applying users.0001_initial... OK
```

### Create superuser:

```bash
python manage.py createsuperuser
```

Follow the prompts to create your admin account.

### Start development server:

```bash
python manage.py runserver
```

You should see:
```
Starting development server at http://127.0.0.1:8000/
```

### Verify Backend:

Open your browser and visit:

- API Health Check: <http://localhost:8000/api/health>
  - Should return: `{"status": "healthy"}`
- API Documentation: <http://localhost:8000/api/docs>
- Admin Panel: <http://localhost:8000/admin>

---

## Step 4: Setup Frontend (React)

Open a **new terminal** (keep backend running).

### Navigate to frontend directory:

```bash
cd frontend
```

### Install dependencies:

```bash
npm install
```

### Create environment file:

```bash
cp .env.example .env
```

### Edit `.env` file (if needed):

```env
VITE_API_URL=http://localhost:8000/api
```

### Start development server:

```bash
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### Verify Frontend:

Open your browser and visit: <http://localhost:5173>

You should see the Get-It Print homepage with navigation links.

---

## Step 5: Verify Full Stack Integration

1. **Check API Connection:**
   - Frontend should display: "Backend API is configured at: http://localhost:8000/api"

2. **Test API from Frontend:**
   - Open browser console (F12)
   - Run: `fetch('http://localhost:5173/api/health').then(r => r.json()).then(console.log)`
   - Should return: `{status: "healthy"}`

3. **Test CORS:**
   - Navigate to different pages on the frontend
   - No CORS errors should appear in the console

---

## Common Issues & Solutions

### Issue: "Port 8000 already in use"

**Solution:**

```bash
# Find process using port 8000
lsof -ti:8000

# Kill the process
lsof -ti:8000 | xargs kill -9

# Or on Windows:
netstat -ano | findstr :8000
taskkill /PID <process_id> /F
```

### Issue: "Port 5173 already in use"

**Solution:**

```bash
# Find and kill process using port 5173
lsof -ti:5173 | xargs kill -9
```

### Issue: "psycopg2 installation failed"

**On macOS:**
```bash
brew install postgresql@14
export PATH="/opt/homebrew/opt/postgresql@14/bin:$PATH"
pip install psycopg2-binary
```

**On Ubuntu:**
```bash
sudo apt-get install libpq-dev python3-dev
pip install psycopg2-binary
```

**On Windows:**
- Install PostgreSQL with development files
- Or use binary wheel: `pip install psycopg2-binary`

### Issue: "Database connection refused"

**Check PostgreSQL is running:**

```bash
# macOS
brew services list

# Linux
sudo systemctl status postgresql

# Windows
services.msc  # Look for PostgreSQL service
```

**Test connection:**

```bash
psql -U postgres -d printittech_db
```

If this fails, check:
- PostgreSQL service is running
- Username/password in `.env` are correct
- Database exists: `psql -U postgres -l`

### Issue: "django.core.exceptions.ImproperlyConfigured"

**Solution:**
- Check all environment variables in `.env`
- Ensure `.env` file is in the `backend/` directory
- Verify SECRET_KEY is set
- Restart the development server

### Issue: "npm ERR! network"

**Solution:**

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: "ModuleNotFoundError: No module named 'X'"

**Solution:**

```bash
# Make sure virtual environment is activated
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Reinstall requirements
pip install -r requirements.txt
```

---

## Development Commands

### Backend Commands

```bash
# Activate virtual environment
source venv/bin/activate  # macOS/Linux
venv\Scripts\activate     # Windows

# Run development server
python manage.py runserver

# Run on different port
python manage.py runserver 8080

# Make migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Django shell
python manage.py shell

# Run tests
python manage.py test

# Collect static files
python manage.py collectstatic

# Show all URLs
python manage.py show_urls  # If django-extensions installed
```

### Frontend Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint

# Run tests (when configured)
npm test
```

---

## Next Steps

Now that your environment is set up, you can:

1. **Explore the Admin Panel:**
   - Visit: <http://localhost:8000/admin>
   - Login with your superuser credentials
   - Explore the Users model

2. **Check API Documentation:**
   - Visit: <http://localhost:8000/api/docs>
   - See the interactive API documentation
   - Test the health endpoint

3. **Start Development:**
   - Read [DEVELOPMENT.md](DEVELOPMENT.md) for development workflow
   - Check the MVP features in [README.md](README.md)
   - Start implementing authentication system

4. **Learn the Stack:**
   - [Django Documentation](https://docs.djangoproject.com/)
   - [Django-Ninja Tutorial](https://django-ninja.rest-framework.com/tutorial/)
   - [React Documentation](https://react.dev/)
   - [Vite Guide](https://vitejs.dev/guide/)

---

## Quick Start Scripts

For convenience, use the provided scripts:

### Start Backend:

```bash
./start-backend.sh
```

### Start Frontend:

```bash
./start-frontend.sh
```

---

## Database GUI Tools (Optional)

For easier database management, consider using:

- **pgAdmin** - <https://www.pgadmin.org/>
- **DBeaver** - <https://dbeaver.io/>
- **TablePlus** - <https://tableplus.com/>
- **Postico** (macOS) - <https://eggerapps.at/postico/>

---

## VS Code Extensions (Recommended)

- **Python** - ms-python.python
- **Django** - batisteo.vscode-django
- **ESLint** - dbaeumer.vscode-eslint
- **Prettier** - esbenp.prettier-vscode
- **PostgreSQL** - ckolkman.vscode-postgres
- **Thunder Client** - rangav.vscode-thunder-client (for API testing)

---

## Environment Checklist

Before starting development, verify:

- [ ] Python 3.12+ installed
- [ ] Node.js 20+ installed
- [ ] PostgreSQL installed and running
- [ ] Database `printittech_db` created
- [ ] Backend virtual environment created
- [ ] Backend dependencies installed
- [ ] Backend `.env` file configured
- [ ] Migrations applied
- [ ] Superuser created
- [ ] Backend server runs without errors
- [ ] Frontend dependencies installed
- [ ] Frontend `.env` file configured
- [ ] Frontend server runs without errors
- [ ] Can access API at <http://localhost:8000/api/health>
- [ ] Can access frontend at <http://localhost:5173>

---

## Getting Help

If you encounter issues:

1. Check this document's "Common Issues" section
2. Review [DEVELOPMENT.md](DEVELOPMENT.md) for detailed guides
3. Check Django and Django-Ninja documentation
4. Review error messages carefully - they often contain the solution
5. Check server logs in the terminal

---

**You're all set! Happy coding! 🚀**
