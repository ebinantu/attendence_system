from django.db import models
from django.conf import settings
from django.contrib.auth.hashers import make_password, check_password
import os

def student_photo_path(instance, filename):
    return os.path.join("students", filename)

class Student(models.Model):
    name = models.CharField(max_length=100)
    reg_no = models.CharField(max_length=50, unique=True)
    
    # Authentication fields
    student_id = models.CharField(max_length=50, unique=True, null=True, blank=True)
    password = models.CharField(max_length=255, null=True, blank=True)  # hashed password

    # Store representative image (first image automatically)
    image = models.ImageField(upload_to="students/", null=True, blank=True)

    # Not required, embeddings stored per-photo
    face_embedding = models.JSONField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True, null=True)

    def set_password(self, raw_password):
        self.password = make_password(raw_password)
        
    def check_password(self, raw_password):
        return check_password(raw_password, self.password)

    def __str__(self):
        return self.name


class StudentPhoto(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to="students/")
    embedding = models.JSONField(null=True, blank=True)


class AttendanceWindow(models.Model):
    """Defines time windows when attendance can be marked"""
    name = models.CharField(max_length=100)  # e.g., "Morning Session"
    start_time = models.TimeField()
    end_time = models.TimeField()
    grace_period_minutes = models.IntegerField(default=10)  # Late if after this
    is_active = models.BooleanField(default=True)
    days_of_week = models.CharField(max_length=50, default="0,1,2,3,4")  # 0=Mon, 6=Sun
    
    def __str__(self):
        return f"{self.name} ({self.start_time} - {self.end_time})"


class Attendance(models.Model):
    ENTRY_TYPE_CHOICES = [
        ('ON_TIME', 'On Time'),
        ('LATE', 'Late'),
        ('SPECIAL', 'Special Entry'),
    ]
    
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    timestamp = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default="Present")
    entry_type = models.CharField(max_length=10, choices=ENTRY_TYPE_CHOICES, default='ON_TIME')
    is_late = models.BooleanField(default=False)
    attendance_window = models.ForeignKey(AttendanceWindow, on_delete=models.SET_NULL, null=True, blank=True)
    special_entry = models.ForeignKey('SpecialEntryRequest', on_delete=models.SET_NULL, null=True, blank=True)
    
    class Meta:
        ordering = ['-timestamp']


class SpecialEntryRequest(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    ]
    
    CATEGORY_CHOICES = [
        ('LATE', 'Late Arrival'),
        ('ABSENT', 'Absent'),
        ('TECHNICAL', 'Technical Issue'),
        ('MEDICAL', 'Medical'),
        ('OTHER', 'Other'),
    ]
    
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="special_entries")
    date = models.DateField()
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    reason = models.TextField()
    attachment = models.FileField(upload_to="special_entries/", null=True, blank=True)
    
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='PENDING')
    teacher_remarks = models.TextField(null=True, blank=True)
    reviewed_by = models.CharField(max_length=100, null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.student.name} - {self.category} - {self.status}"
