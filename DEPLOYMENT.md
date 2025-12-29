# Attendance System - Deployment Guide

Complete guide to set up the Attendance System on a new machine.

## Prerequisites

Before starting, ensure the following are installed:

### Required Software
- **Python 3.8+** - [Download](https://www.python.org/downloads/)
- **Node.js 16+** - [Download](https://nodejs.org/)
- **Git** - [Download](https://git-scm.com/downloads/)
- **MySQL** (or any compatible database)

### Verify Installations
```bash
python3 --version
node --version
npm --version
git --version
```

---

## Step-by-Step Setup

### 1. Clone the Repository
```bash
git clone https://github.com/devarajma/attendence_system.git
cd attendence_system
```

### 2. Run One-Command Setup
This will install all backend and frontend dependencies:

```bash
./setup.sh
```

**What this does:**
- Creates Python virtual environment
- Installs Python packages (Django, InsightFace, PyTorch, OpenCV, etc.)
- Installs Node.js packages (React, Axios, etc.)
- Downloads Silent-Face-Anti-Spoofing models

**Note:** This may take 5-10 minutes depending on your internet speed (PyTorch is ~75MB).

---

### 3. Configure Database

Edit the database settings in `backend/backend/settings.py`:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'attendance_db',          # Your database name
        'USER': 'your_username',          # Your MySQL username
        'PASSWORD': 'your_password',      # Your MySQL password
        'HOST': 'localhost',
        'PORT': '3306',
    }
}
```

**Create the database:**
```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE attendance_db;
exit;
```

---

### 4. Run Database Migrations

```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
python manage.py migrate
```

---

### 5. Create Admin User (Optional)

```bash
python manage.py createsuperuser
```

Follow the prompts to create an admin account.

---

### 6. Start the Application

Open **two separate terminal windows**:

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # On Windows: venv\Scripts\activate
python manage.py runserver
```
Backend will run at: http://localhost:8000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```
Frontend will run at: http://localhost:3000

---

## Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **Admin Panel:** http://localhost:8000/admin

---

## Troubleshooting

### Issue: Python packages fail to install
**Solution:**
```bash
cd backend
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

### Issue: Node modules fail to install
**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Issue: Database connection error
**Solution:**
- Verify MySQL is running
- Check database credentials in `settings.py`
- Ensure database exists: `CREATE DATABASE attendance_db;`

### Issue: Port already in use
**Solution:**
```bash
# Backend (change port)
python manage.py runserver 8001

# Frontend (change port in package.json)
# Set: "start": "PORT=3001 react-scripts start"
```

### Issue: Camera not working
**Solution:**
- Grant camera permissions in browser
- Use HTTPS or localhost (required for camera access)
- Check browser compatibility (Chrome/Edge recommended)

### Issue: Face detection not working
**Solution:**
- Verify InsightFace is installed: `pip show insightface`
- Check if models are downloaded in `backend/resources/`
- Restart the backend server

### Issue: Anti-spoofing models not found
**Solution:**
```bash
cd backend
git clone https://github.com/minivision-ai/Silent-Face-Anti-Spoofing.git resources/Silent-Face-Anti-Spoofing
```

---

## System Requirements

### Minimum Requirements
- **CPU:** Dual-core processor
- **RAM:** 4GB (8GB recommended)
- **Storage:** 2GB free space
- **OS:** Windows 10, macOS 10.14+, Ubuntu 18.04+

### Recommended for Better Performance
- **CPU:** Quad-core processor
- **RAM:** 8GB+
- **GPU:** Optional (CUDA-compatible GPU for faster processing)

---

## Features Included

✅ Face Recognition with InsightFace  
✅ Anti-Spoofing (prevents photo/video attacks)  
✅ Real-time face detection and bounding boxes  
✅ Attendance tracking with time windows  
✅ Student, Teacher, and Admin dashboards  
✅ Late arrival detection  
✅ Special entry requests  
✅ CSV export  

---

## Quick Reference

### Stop Servers
Press `Ctrl+C` in both terminal windows

### Update Code
```bash
git pull origin master
cd backend && source venv/bin/activate && pip install -r requirements.txt
cd ../frontend && npm install
```

### Reset Database
```bash
cd backend
python manage.py flush
python manage.py migrate
```

---

## Need Help?

- Check the [SETUP.md](./SETUP.md) for manual setup instructions
- Review [how_to_run.txt](./how_to_run.txt) for additional notes
- Check console logs for error messages

---

## Security Notes

⚠️ **Before deploying to production:**

1. Change `SECRET_KEY` in `settings.py`
2. Set `DEBUG = False` in `settings.py`
3. Configure `ALLOWED_HOSTS` in `settings.py`
4. Use environment variables for sensitive data
5. Set up HTTPS
6. Configure CORS properly
7. Enable authentication for all endpoints

---

**Last Updated:** December 27, 2025  
**Version:** 1.0.0 with Anti-Spoofing
