# cPanel Deployment Guide

This guide covers deploying the Get-It Print application on cPanel hosting.

## Prerequisites

### What You Need on Your cPanel Hosting

- **Python 3.9+** (most cPanel hosts support Python via "Setup Python App")
- **PostgreSQL** (check "PostgreSQL Databases" in cPanel)
- **Node.js** (for building the frontend)
- **SSH Access** (recommended but not required)
- **Sufficient storage** for media files

### Before You Start

1. Verify your hosting supports:
   - Python applications
   - PostgreSQL databases
   - Custom domains/subdomains

2. Have ready:
   - Your domain name
   - cPanel login credentials
   - FTP/SSH credentials

---

## Step 1: Setup PostgreSQL Database

### In cPanel:

1. Navigate to **"PostgreSQL Databases"**
2. Create a new database:
   - Database name: `cpanelusername_printit` (cPanel adds prefix automatically)
   - Note the full database name

3. Create a database user:
   - Username: `cpanelusername_printit_user`
   - Password: Generate a strong password
   - **Save these credentials securely**

4. Add user to database:
   - Select the user
   - Select the database
   - Grant **ALL PRIVILEGES**

5. Note your database connection details:
   ```
   DB_NAME: cpanelusername_printit
   DB_USER: cpanelusername_printit_user
   DB_PASSWORD: your-generated-password
   DB_HOST: localhost
   DB_PORT: 5432
   ```

---

## Step 2: Prepare Your Application

### A. Build the Frontend

On your local machine:

```bash
cd frontend
npm install
npm run build
```

This creates a `dist/` folder with your production frontend.

### B. Prepare Backend Files

1. Update your `.env` file with production settings:

```env
# Django Settings
SECRET_KEY=generate-a-secure-random-key-here
DEBUG=False
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com

# Database
DB_NAME=cpanelusername_printit
DB_USER=cpanelusername_printit_user
DB_PASSWORD=your-database-password
DB_HOST=localhost
DB_PORT=5432

# CORS Settings
CORS_ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# JWT Settings
JWT_SECRET_KEY=another-secure-random-key

# Stripe Payment
STRIPE_PUBLIC_KEY=pk_live_your_key
STRIPE_SECRET_KEY=sk_live_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

2. Generate secure keys:
```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

---

## Step 3: Upload Files to cPanel

### Option A: Using File Manager (No SSH)

1. **Compress your backend folder:**
   ```bash
   cd backend
   zip -r backend.zip . -x "venv/*" -x "*.pyc" -x "__pycache__/*" -x "db.sqlite3"
   ```

2. **Upload via cPanel File Manager:**
   - Navigate to your home directory (usually `/home/yourusername/`)
   - Create folder: `printittech`
   - Upload `backend.zip`
   - Extract the archive
   - Upload your `.env` file separately

3. **Upload frontend build:**
   - Navigate to `public_html/` or your domain's document root
   - Create folder: `static` (for React build)
   - Upload contents of `frontend/dist/` to this folder

### Option B: Using SSH/SCP (Recommended)

```bash
# From your local machine
scp -r backend/ user@yourserver.com:~/printittech/
scp -r frontend/dist/ user@yourserver.com:~/public_html/static/
```

---

## Step 4: Setup Python Application in cPanel

1. Navigate to **"Setup Python App"** in cPanel

2. Click **"Create Application"**

3. Configure:
   - **Python version**: 3.9 or higher
   - **Application root**: `/home/yourusername/printittech`
   - **Application URL**: Choose your domain or subdomain (e.g., `api.yourdomain.com`)
   - **Application startup file**: `config/wsgi.py`
   - **Application Entry point**: `application`

4. Click **"Create"**

5. Note the **"Enter to the virtual environment"** command shown. It looks like:
   ```bash
   source /home/yourusername/virtualenv/printittech/3.9/bin/activate
   ```

---

## Step 5: Install Dependencies & Configure

### Using SSH:

```bash
# SSH into your server
ssh user@yourserver.com

# Navigate to your app
cd printittech

# Activate virtual environment
source /home/yourusername/virtualenv/printittech/3.9/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Collect static files
python manage.py collectstatic --noinput
```

### Without SSH (using cPanel Terminal):

cPanel provides a web-based terminal:
1. Navigate to **"Terminal"** in cPanel
2. Run the same commands as above

---

## Step 6: Configure WSGI Application

Create a `passenger_wsgi.py` file in your application root:

```python
import sys
import os

# Add your project directory to the sys.path
project_home = '/home/yourusername/printittech'
if project_home not in sys.path:
    sys.path.insert(0, project_home)

# Set environment variables
os.environ['DJANGO_SETTINGS_MODULE'] = 'config.settings'

# Activate virtual environment
activate_this = '/home/yourusername/virtualenv/printittech/3.9/bin/activate_this.py'
with open(activate_this) as file_:
    exec(file_.read(), dict(__file__=activate_this))

# Import Django application
from config.wsgi import application
```

---

## Step 7: Configure Static Files Serving

### Option A: Serve via Django (Simple)

In cPanel File Manager, create `.htaccess` in your domain root:

```apache
RewriteEngine On
RewriteCond %{REQUEST_URI} !^/static/
RewriteRule ^(.*)$ http://127.0.0.1:YOUR_PORT/$1 [P,L]
```

### Option B: Serve via Apache (Recommended)

1. Keep React build in `public_html/`
2. Configure Django to serve only API:

Create `.htaccess` in `public_html/`:

```apache
# Serve API requests
RewriteEngine On
RewriteCond %{REQUEST_URI} ^/api/
RewriteRule ^(.*)$ http://127.0.0.1:YOUR_PORT/$1 [P,L]

# Serve React app for all other requests
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

---

## Step 8: Configure Frontend API Endpoint

Update your frontend's API URL to point to your domain:

In `frontend/.env.production`:
```env
VITE_API_URL=https://yourdomain.com/api
```

Rebuild frontend:
```bash
npm run build
```

Re-upload the `dist/` folder.

---

## Step 9: Restart Application

In cPanel:
1. Go to **"Setup Python App"**
2. Find your application
3. Click **"Restart"**

Or via SSH:
```bash
touch ~/printittech/tmp/restart.txt
```

---

## Step 10: Test Your Deployment

1. **Test API:**
   - Visit: `https://yourdomain.com/api/health`
   - Should return: `{"status": "healthy"}`

2. **Test Admin:**
   - Visit: `https://yourdomain.com/admin`
   - Login with superuser credentials

3. **Test Frontend:**
   - Visit: `https://yourdomain.com`
   - Should load React app

---

## Troubleshooting

### "Internal Server Error"

Check error logs:
```bash
# In cPanel: "Errors" section
# Or via SSH:
tail -f ~/logs/error_log
```

Common causes:
- Wrong Python version
- Missing dependencies
- Database connection failed
- Wrong file permissions

### Database Connection Failed

Verify:
1. PostgreSQL is running
2. Database credentials in `.env` are correct
3. User has all privileges on database

Test connection:
```bash
psql -h localhost -U cpanelusername_printit_user -d cpanelusername_printit
```

### Static Files Not Loading

1. Ensure `DEBUG=False` in production
2. Run `python manage.py collectstatic`
3. Check `.htaccess` configuration
4. Verify file permissions (644 for files, 755 for directories)

### Media Uploads Failing

1. Create upload directories:
   ```bash
   mkdir -p ~/public_html/uploads/{products,payments,orders}
   chmod 755 ~/public_html/uploads
   chmod 755 ~/public_html/uploads/*
   ```

2. Configure environment variables in `.env`:
   ```bash
   # Image Upload Settings (Production cPanel)
   UPLOAD_BASE_DIR=/home/getittec/public_html/uploads
   UPLOAD_PUBLIC_URL=https://get-ittech.com/uploads
   MAX_UPLOAD_MB=5
   ```

3. Verify public URL access:
   - Visit `https://get-ittech.com/uploads/` in browser
   - Should show empty directory or 403 (forbidden) - both are fine
   - If 404, check Apache configuration

4. Test upload functionality:
   - Upload a payment proof as a customer
   - Upload a product image as admin
   - Verify images appear in admin dashboard

---

## Maintenance

### Updating the Application

```bash
# SSH into server
ssh user@yourserver.com

# Navigate to app
cd printittech

# Activate virtual environment
source /home/yourusername/virtualenv/printittech/3.9/bin/activate

# Pull latest changes (if using git)
git pull origin main

# Install new dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Collect static files
python manage.py collectstatic --noinput

# Restart app
touch ~/printittech/tmp/restart.txt
```

### Database Backups

In cPanel:
1. Navigate to **"phpPgAdmin"**
2. Select your database
3. Click **"Export"**
4. Save the SQL dump

Or via SSH:
```bash
pg_dump -h localhost -U cpanelusername_printit_user cpanelusername_printit > backup.sql
```

### Viewing Logs

```bash
# Application logs
tail -f ~/logs/error_log

# Django logs (if configured)
tail -f ~/printittech/logs/django.log
```

---

## Performance Tips

1. **Enable caching:**
   - Consider using database caching
   - Configure browser caching in `.htaccess`

2. **Optimize database:**
   - Add indexes to frequently queried fields
   - Use `select_related()` and `prefetch_related()`

3. **Compress static files:**
   - Enable gzip compression in `.htaccess`
   - Minify CSS/JS (already done by Vite)

4. **Use CDN:**
   - Serve static assets via CDN (e.g., CloudFlare)
   - Offload media files to S3 or similar

---

## Security Checklist

- [ ] `DEBUG=False` in production
- [ ] Strong `SECRET_KEY` set
- [ ] Database password is strong
- [ ] HTTPS enabled (SSL certificate installed)
- [ ] `ALLOWED_HOSTS` configured correctly
- [ ] File permissions set correctly (files: 644, dirs: 755)
- [ ] `.env` file not publicly accessible
- [ ] Admin URL changed from `/admin` (optional but recommended)
- [ ] Rate limiting configured (consider django-ratelimit)
- [ ] Security headers configured
- [ ] Regular backups scheduled

---

## Common cPanel Limitations

1. **No Redis/Celery**: That's why we're using PostgreSQL for queues
2. **Resource limits**: Check your hosting plan's limits
3. **Python version**: May not have latest Python
4. **No root access**: Can't install system packages
5. **Process limits**: Background tasks may be killed

---

## Alternative: Using Subdomain for API

If you want to separate API and frontend:

1. Create subdomain: `api.yourdomain.com`
2. Point it to `/home/yourusername/printittech`
3. Point main domain to `/home/yourusername/public_html`
4. Update CORS settings to allow main domain
5. Update frontend API URL to `https://api.yourdomain.com`

---

## Support Resources

- [cPanel Documentation](https://docs.cpanel.net/)
- [Django Deployment Checklist](https://docs.djangoproject.com/en/stable/howto/deployment/checklist/)
- [Django-Ninja Docs](https://django-ninja.rest-framework.com/)

---

## Need Help?

Common issues:
1. Check error logs first
2. Verify environment variables
3. Test database connection
4. Check file permissions
5. Contact your hosting provider support
