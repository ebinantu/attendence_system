from django.db import models
from django.conf import settings
import os

def student_photo_path(instance, filename):
    return os.path.join("students", filename)

class Student(models.Model):
    name = models.CharField(max_length=100)
    reg_no = models.CharField(max_length=50, unique=True)

    # Store representative image (first image automatically)
    image = models.ImageField(upload_to="students/", null=True, blank=True)

    # Not required, embeddings stored per-photo
    face_embedding = models.JSONField(null=True, blank=True)

    def __str__(self):
        return self.name


class StudentPhoto(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to="students/")
    embedding = models.JSONField(null=True, blank=True)


class Attendance(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    timestamp = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default="Present")
