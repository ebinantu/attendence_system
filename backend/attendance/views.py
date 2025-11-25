from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Student
from .serializers import StudentSerializer
from insightface.app import FaceAnalysis
import cv2, numpy as np

app = FaceAnalysis(name="buffalo_l")
app.prepare(ctx_id=0)

def compute_embedding(image_path):
    img = cv2.imread(image_path)
    faces = app.get(img)
    if len(faces) == 0:
        return None
    return faces[0].embedding.tolist()


@api_view(['POST'])
def add_student(request):
    serializer = StudentSerializer(data=request.data)
    if serializer.is_valid():
        student = serializer.save()

        # compute embedding
        embedding = compute_embedding(student.image.path)
        if embedding is None:
            student.delete()
            return Response({"error": "Face not detected"}, status=400)

        student.embedding = embedding
        student.save()

        return Response({"message": "Student added successfully"}, status=201)

    return Response(serializer.errors, status=400)


@api_view(['GET'])
def list_students(request):
    students = Student.objects.all()
    serializer = StudentSerializer(students, many=True)
    return Response(serializer.data)


from .models import Student, Attendance
from django.utils import timezone
from rest_framework.parsers import MultiPartParser, FormParser
import numpy as np

@api_view(['POST'])
def mark_attendance(request):
    if "image" not in request.FILES:
        return Response({"error": "Image not found"}, status=400)

    image_file = request.FILES["image"]
    temp_path = "media/temp_attendance.jpg"

    # Save temp file
    with open(temp_path, "wb+") as f:
        for chunk in image_file.chunks():
            f.write(chunk)

    # Get embedding
    img = cv2.imread(temp_path)
    faces = app.get(img)
    if len(faces) == 0:
        return Response({"error": "No face detected"}, status=400)

    embedding = faces[0].embedding

    # Load all students
    students = Student.objects.exclude(embedding=None)

    best_match = None
    best_distance = 1e9

    # Compare embeddings
    for student in students:
        student_embed = np.array(student.embedding)
        distance = np.linalg.norm(student_embed - embedding)

        if distance < best_distance:
            best_distance = distance
            best_match = student

    # Accept only if within threshold
    if best_distance > 1.2:
        return Response({"error": "Face not recognized"}, status=400)

    # Create attendance entry
    Attendance.objects.create(student=best_match)

    return Response({
        "message": "Attendance marked",
        "student": best_match.name,
        "roll_number": best_match.roll_number,
        "distance": float(best_distance)
    })


@api_view(['GET'])
def attendance_list(request):
    records = Attendance.objects.order_by("-timestamp")
    data = [
        {
            "id": r.id,
            "student": r.student.name,
            "roll_number": r.student.roll_number,
            "timestamp": r.timestamp
        }
        for r in records
    ]
    return Response(data)
