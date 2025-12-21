"""
Script to create or update attendance window for all days
Run this to configure attendance window settings
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from attendance.models import AttendanceWindow
from datetime import time

# Delete existing windows
AttendanceWindow.objects.all().delete()

# Create new window that works ALL WEEK (0-6 = Monday to Sunday)
window = AttendanceWindow.objects.create(
    name="All Week Session",
    start_time=time(8, 0),      # 8:00 AM
    end_time=time(22, 0),       # 10:00 PM (generous window for testing)
    grace_period_minutes=30,    # 30 minutes grace period
    is_active=True,
    days_of_week="0,1,2,3,4,5,6"  # All 7 days
)

print("✅ Attendance window created successfully!")
print(f"   Name: {window.name}")
print(f"   Time: {window.start_time.strftime('%I:%M %p')} - {window.end_time.strftime('%I:%M %p')}")
print(f"   Days: Monday to Sunday (all week)")
print(f"   Grace Period: {window.grace_period_minutes} minutes")
print(f"   Active: {window.is_active}")
print("\n🎯 Students can now mark attendance during this time window!")
