"""
Setup script to create test students with login credentials
Run this with: ../venv/bin/python setup_test_students.py
"""

import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from attendance.models import Student, AttendanceWindow
from datetime import time

def setup_test_data():
    print("Setting up test data...")
    
    # Create an attendance window
    window, created = AttendanceWindow.objects.get_or_create(
        name="Morning Session",
        defaults={
            'start_time': time(8, 0),
            'end_time': time(12, 0),
            'grace_period_minutes': 15,
            'is_active': True,
            'days_of_week': '0,1,2,3,4'  # Monday to Friday
        }
    )
    print(f"✓ Attendance window: {window.name}")
    
    # Update existing students with credentials or create new ones
    students_data = [
        {'name': 'John Doe', 'reg_no': 'S001', 'student_id': 'student1', 'password': 'password123'},
        {'name': 'Jane Smith', 'reg_no': 'S002', 'student_id': 'student2', 'password': 'password123'},
        {'name': 'Alice Johnson', 'reg_no': 'S003', 'student_id': 'student3', 'password': 'password123'},
    ]
    
    for data in students_data:
        student, created = Student.objects.get_or_create(
            reg_no=data['reg_no'],
            defaults={'name': data['name']}
        )
        
        # Set credentials
        student.student_id = data['student_id']
        student.set_password(data['password'])
        student.save()
        
        status = "Created" if created else "Updated"
        print(f"✓ {status} student: {student.name} (ID: {student.student_id})")
    
    print("\n" + "="*50)
    print("Test students setup complete!")
    print("="*50)
    print("\nYou can now login with:")
    for data in students_data:
        print(f"  Student ID: {data['student_id']}")
        print(f"  Password: {data['password']}")
        print()

if __name__ == "__main__":
    setup_test_data()
