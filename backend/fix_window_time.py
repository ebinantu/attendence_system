"""
Fix attendance window time to proper end time
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from attendance.models import AttendanceWindow
from datetime import time

# Update the window
window = AttendanceWindow.objects.first()
if window:
    window.start_time = time(8, 0)   # 8:00 AM
    window.end_time = time(22, 0)    # 10:00 PM (NOT 23:04!)
    window.save()
    print(f"✅ Updated window: {window.start_time} - {window.end_time}")
else:
    print("❌ No window found!")
