# Attendance System

A collaborative attendance-management project with a React frontend and a Django API. It explores face-assisted attendance marking alongside student, teacher and administrator workflows.

## Features

The project includes face analysis and attendance marking, student records, dashboards, attendance history and special-entry requests.

Administrator endpoints cover attendance windows, special-entry review, downloads and department and teacher management. The backend also includes liveness and anti-spoofing components.

## Tech stack

React, React Router, Axios and react-webcam on the frontend; Django and Django REST Framework on the backend. Face-processing dependencies include InsightFace, OpenCV and PyTorch.

## Local development

These steps are a starting point and have not been verified on a fresh checkout. Face-processing packages and model resources may require platform-specific setup.

Clone `https://github.com/ebinantu/attendence_system.git`. In `backend/`, create a virtual environment with `python -m venv .venv` and activate it for your OS. Then run `python -m pip install -r requirements.txt`, `python manage.py migrate` and `python manage.py runserver`.

In a separate terminal, run `npm install` and `npm start` from `frontend/`. The Create React App development server normally opens at `http://localhost:3000`. Camera-based flows need a webcam and browser permission.

The checked-in Django settings use SQLite with the database name `facial_attendance_db`; review `backend/backend/settings.py` for local configuration. The API client in `frontend/src/api.js` points to `http://127.0.0.1:8000/api`; update it if the backend runs elsewhere.

## Notes

This repository includes development settings and face-processing code. Review configuration, security and biometric-data handling before real-world deployment; do not use real student data without appropriate consent and safeguards.
