# Attendance System - Complete Setup Guide

This project consists of a Django backend and React frontend with face recognition and anti-spoofing capabilities.

## Quick Setup (One Command)

Run the setup script to install all dependencies:

```bash
./setup.sh
```

This will:
- Create Python virtual environment
- Install all Python packages (Django, InsightFace, PyTorch, etc.)
- Install all Node.js packages (React dependencies)
- Clone Silent-Face-Anti-Spoofing repository

## Manual Setup

If you prefer manual installation:

### Backend (Python)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Frontend (Node.js)
```bash
cd frontend
npm install
```

### Anti-Spoofing Models
```bash
cd backend
mkdir -p resources
git clone https://github.com/minivision-ai/Silent-Face-Anti-Spoofing.git resources/Silent-Face-Anti-Spoofing
```

## Running the Application

### Start Backend
```bash
cd backend
source venv/bin/activate
python manage.py runserver
```

### Start Frontend
```bash
cd frontend
npm start
```

## Requirements

### Backend Dependencies (Python)
- Django 5.2.8
- InsightFace 0.7.3
- PyTorch 2.9.1
- OpenCV 4.12.0
- See `backend/requirements.txt` for complete list

### Frontend Dependencies (Node.js)
- React 18.x
- Axios
- React Router
- See `frontend/package.json` for complete list

## Features

✅ Face Recognition with InsightFace
✅ Anti-Spoofing with MiniFASNet (prevents photo/video attacks)
✅ Real-time face detection and bounding boxes
✅ Attendance tracking with time windows
✅ Student, Teacher, and Admin dashboards
