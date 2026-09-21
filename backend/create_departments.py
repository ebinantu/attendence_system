"""
Quick setup script to create initial departments
Run this with: python create_departments.py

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
"""
import os
import sys
import django

# Setup Django environment
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from attendance.models import Department


def add_department():
    name = input("Enter department name: ")
    code = input("Enter department code: ").upper()
    description = input("Enter description: ")

    dept, created = Department.objects.get_or_create(
        code=code,
        defaults={
            'name': name,
            'description': description,
            'is_active': True
        }
    )

    if created:
        print(f"✓ Department '{name}' created successfully.")
    else:
        print(f"- Department with code '{code}' already exists.")


def delete_department():
    code = input("Enter department code to delete: ").upper()

    try:
        dept = Department.objects.get(code=code)
        confirm = input(f"Are you sure you want to delete '{dept.name}'? (yes/no): ")

        if confirm.lower() == "yes":
            dept.delete()
            print("✓ Department deleted successfully.")
        else:
            print("Deletion cancelled.")

    except Department.DoesNotExist:
        print("✗ Department not found.")


def list_departments():
    depts = Department.objects.all()
    if depts.exists():
        print("\nExisting Departments:")
        for dept in depts:
            print(f"- {dept.name} ({dept.code})")
    else:
        print("No departments found.")


if __name__ == "__main__":
    print("\nDepartment Management")
    print("1. Add Department")
    print("2. Delete Department")
    print("3. List Departments")

    choice = input("Select an option (1/2/3): ")

    if choice == "1":
        add_department()
    elif choice == "2":
        delete_department()
    elif choice == "3":
        list_departments()
    else:
        print("Invalid choice.")