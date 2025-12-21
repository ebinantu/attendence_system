"""
Quick setup script to create initial departments
Run this with: python create_departments.py
"""
import os
import sys
import django

# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from attendance.models import Department

# Create departments
departments = [
    {'name': 'Computer Science', 'code': 'CS', 'description': 'Computer Science Department'},
    {'name': 'Information Technology', 'code': 'IT', 'description': 'Information Technology Department'},
    {'name': 'Electronics & Communication', 'code': 'EC', 'description': 'Electronics Department'},
    {'name': 'Mechanical Engineering', 'code': 'ME', 'description': 'Mechanical Engineering Department'},
    {'name': 'Civil Engineering', 'code': 'CE', 'description': 'Civil Engineering Department'},
]

print("Creating departments...")
created_count = 0

for dept_data in departments:
    dept, created = Department.objects.get_or_create(
        code=dept_data['code'],
        defaults={
            'name': dept_data['name'],
            'description': dept_data['description'],
            'is_active': True
        }
    )
    if created:
        print(f"✓ Created: {dept.name} ({dept.code})")
        created_count += 1
    else:
        print(f"- Already exists: {dept.name} ({dept.code})")

print(f"\nDone! {created_count} new departments created.")
print(f"Total departments in database: {Department.objects.count()}")
