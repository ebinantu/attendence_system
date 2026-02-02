# Attendance System - Complete Setup Guide

This project is a comprehensive attendance management system with Django backend and React frontend, featuring face recognition and anti-spoofing capabilities.

---

## 📋 Prerequisites

Before starting, ensure you have:
- **Python 3.8+** installed ([Download Python](https://www.python.org/downloads/))
- **Node.js 14+** and npm installed ([Download Node.js](https://nodejs.org/))
- **Git** installed ([Download Git](https://git-scm.com/downloads))
- **Visual C++ Build Tools** (Windows only - for some Python packages)

---

## 🚀 Setup Instructions

### Step 1: Clone the Repository from GitHub

```bash
# Clone the repository
git clone <your-github-repo-url>

# Navigate to project directory
cd attendence_system
```

> **Note:** Replace `<your-github-repo-url>` with your actual GitHub repository URL.

---

### Step 2: Backend Setup (Django + Python)

#### For Windows:

```powershell
# Navigate to backend folder
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
venv\Scripts\activate

# Install Python dependencies
pip install -r requirements.txt

# Clone anti-spoofing models
mkdir resources
git clone https://github.com/minivision-ai/Silent-Face-Anti-Spoofing.git resources/Silent-Face-Anti-Spoofing
```

#### For Mac/Linux:

```bash
# Navigate to backend folder
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Clone anti-spoofing models
mkdir -p resources
git clone https://github.com/minivision-ai/Silent-Face-Anti-Spoofing.git resources/Silent-Face-Anti-Spoofing
```

---

### Step 3: Database Setup

```bash
# Make sure you're in the backend folder with virtual environment activated

# Run migrations to create database tables
python manage.py migrate

# Create departments (if create_departments.py exists)
python create_departments.py
```

---

### Step 4: Create Admin Account

```bash
# Create a superuser/admin account
python manage.py createsuperuser

# Follow the prompts:
# - Username: (choose admin username)
# - Email: (your email)
# - Password: (choose secure password)
# - Password (again): (confirm password)
```

---

### Step 5: Frontend Setup (React + Node.js)

Open a **new terminal/command prompt** window:

#### For Windows:

```powershell
# Navigate to frontend folder
cd frontend

# Install Node.js dependencies
npm install
```

#### For Mac/Linux:

```bash
# Navigate to frontend folder
cd frontend

# Install Node.js dependencies
npm install
```

---

## ▶️ Running the Application

You need to run **both** backend and frontend simultaneously.

### Terminal 1 - Start Backend:

#### Windows:
```powershell
cd backend
venv\Scripts\activate
python manage.py runserver
```

#### Mac/Linux:
```bash
cd backend
source venv/bin/activate
python manage.py runserver
```

**Backend will run at:** `http://localhost:8000`

---

### Terminal 2 - Start Frontend:

#### Windows/Mac/Linux:
```bash
cd frontend
npm start
```

**Frontend will run at:** `http://localhost:3000`

---

## 🔐 First Time Login

After setup, you can login with:

1. **Admin Dashboard**: Use the superuser credentials you created with `createsuperuser`
2. **Teacher Login**: Create teacher accounts from admin dashboard
3. **Student Login**: Create student accounts from admin dashboard

---

## 📦 Dependencies

### Backend (Python)
- Django 5.2.8 - Web framework
- InsightFace 0.7.3 - Face recognition
- PyTorch 2.9.1 - Deep learning framework
- OpenCV 4.12.0 - Computer vision
- See `backend/requirements.txt` for complete list

### Frontend (Node.js)
- React 18.x - UI framework
- Axios - HTTP client
- React Router - Navigation
- See `frontend/package.json` for complete list

---

## ✨ Features

✅ Face Recognition with InsightFace  
✅ Anti-Spoofing with MiniFASNet (prevents photo/video attacks)  
✅ Real-time face detection and bounding boxes  
✅ Attendance tracking with time windows  
✅ Student, Teacher, and Admin dashboards  
✅ Department management  
✅ Attendance history and reports  

---

## 🔧 Troubleshooting

### Windows-Specific Issues

**Problem: `error: Microsoft Visual C++ 14.0 is required`**
- **Solution**: Install [Visual C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)

**Problem: `python` command not found**
- **Solution**: Make sure Python is added to PATH during installation, or use `py` instead of `python`

**Problem: PowerShell script execution error**
- **Solution**: Run `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser` in PowerShell as Administrator

### General Issues

**Problem: Port 8000 or 3000 already in use**
- **Solution**: Kill the process using that port or change the port:
  - Backend: `python manage.py runserver 8001`
  - Frontend: Set `PORT=3001` before running `npm start`

**Problem: Database errors after migrations**
- **Solution**: Delete `db.sqlite3` and run `python manage.py migrate` again

**Problem: Missing face recognition models**
- **Solution**: InsightFace models download automatically on first run. Ensure internet connection.

**Problem: npm install fails**
- **Solution**: Try deleting `node_modules` and `package-lock.json`, then run `npm install` again

---

## 📝 Additional Notes

- **Database**: The project uses SQLite by default (`db.sqlite3`). Database file is created automatically on first migration.
- **Face Images**: Student face images are stored in `backend/media/faces/`
- **Environment**: Make sure to always activate the virtual environment before running backend commands
- **Updates**: To pull latest changes from GitHub: `git pull origin main`

---

## 🆘 Need Help?

If you encounter any issues not covered here:
1. Check if all prerequisites are installed correctly
2. Ensure virtual environment is activated (for backend)
3. Check terminal output for specific error messages
4. Verify all migrations have been run successfully
