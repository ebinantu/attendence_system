# attendance/views.py
import os
import numpy as np
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
from .models import Student, Attendance
from .serializers import StudentSerializer
from .utils import extract_embedding_from_path
from django.utils import timezone

# ------------------------------
# Add Student API
# ------------------------------
@api_view(["POST"])
def add_student(request):
    serializer = StudentSerializer(data=request.data)
    if serializer.is_valid():
        student = serializer.save()

        # Extract face embedding
        if student.image:
            embedding = extract_embedding_from_path(student.image.path)
            if embedding:
                student.face_embedding = embedding
                student.save()

        return Response(serializer.data, status=201)

    return Response(serializer.errors, status=400)

# ------------------------------
# Cosine Similarity
# ------------------------------
def cos_sim(a, b):
    a = np.array(a)
    b = np.array(b)
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b)))

# ------------------------------
# Recognize Face API
# ------------------------------
@api_view(["POST"])
def recognize_image(request):
    img_file = request.FILES.get("image")
    if not img_file:
        return Response({"error": "No image uploaded"}, status=400)

    # Save temporary image
    temp_path = os.path.join(settings.MEDIA_ROOT, "temp_frame.jpg")
    with open(temp_path, "wb+") as f:
        for chunk in img_file.chunks():
            f.write(chunk)

    # Extract embedding
    from .utils import extract_embedding_from_path
    frame_emb = extract_embedding_from_path(temp_path)
    os.remove(temp_path)

    if frame_emb is None:
        return Response({"error": "No face detected"}, status=400)

    # Compare with all students
    students = Student.objects.exclude(face_embedding=None)
    best_student = None
    best_score = 0

    for s in students:
        score = cos_sim(frame_emb, s.face_embedding)
        if score > best_score:
            best_score = score
            best_student = s

    # Threshold — tune later
    THRESHOLD = 0.55

    if best_student and best_score > THRESHOLD:
        Attendance.objects.create(student=best_student)
        return Response({
            "status": "recognized",
            "student": best_student.name,
            "reg_no": best_student.reg_no,
            "similarity": best_score,
        })

    return Response({"status": "unknown"}, status=404)

