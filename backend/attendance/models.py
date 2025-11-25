from django.db import models

class Student(models.Model):
    name = models.CharField(max_length=100)
    reg_no = models.CharField(max_length=50, unique=True)
    image = models.ImageField(upload_to="students/", null=True, blank=True)   # optional
    face_embedding = models.JSONField(null=True, blank=True)
    

    def __str__(self):
        return f"{self.name} ({self.reg_no})"

class Attendance(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    timestamp = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default="Present")
    
    def __str__(self):
        return f"{self.student.name} - {self.timestamp}"
