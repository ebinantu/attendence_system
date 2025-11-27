from datetime import date
import os
import cv2
import numpy as np
from django.conf import settings
from django.core.files import File
from django.core.files.base import ContentFile
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

# from backend.attendance.utils import compare_embeddings

from .models import Student, StudentPhoto, Attendance
from .serializers import StudentSerializer
from insightface.app import FaceAnalysis
from django.utils.timezone import now

# --- InsightFace app (loaded once) ---
# If you get provider warnings that's fine; it will use CPU provider.
app = FaceAnalysis(name="buffalo_l")
app.prepare(ctx_id=0)

# Ensure media root exists
MEDIA_ROOT = getattr(settings, "MEDIA_ROOT", os.path.join(settings.BASE_DIR, "media"))
os.makedirs(MEDIA_ROOT, exist_ok=True)


# ---------------- Helper functions ----------------
def compute_embedding_from_path(image_path):
    """
    Read image from disk and compute embedding using InsightFace.
    Returns embedding list (floats) or None if no face found / read failed.
    """
    img = cv2.imread(image_path)
    if img is None:
        return None
    faces = app.get(img)
    if len(faces) == 0:
        return None
    emb = faces[0].embedding
    # convert to python list so it's JSON-serializable in JSONField
    return emb.tolist()


def normalize(vec):
    vec = np.array(vec, dtype=float)
    n = np.linalg.norm(vec)
    if n == 0:
        return vec
    return vec / n


def cosine_similarity(a, b):
    a_n = normalize(a)
    b_n = normalize(b)
    return float(np.dot(a_n, b_n))


# ---------------- Add student (multiple photos) ----------------
@api_view(["POST"])
def add_student(request):
    """
    Expects form-data:
      - name
      - reg_no
      - images (multiple files)  --> key name "images"
    Saves Student, creates StudentPhoto rows, computes and stores embeddings.
    """
    name = request.data.get("name")
    reg_no = request.data.get("reg_no")
    images = request.FILES.getlist("images")

    if not name or not reg_no or not images:
        return Response({"error": "name, reg_no and images (multiple) are required"}, status=status.HTTP_400_BAD_REQUEST)

    # create student
    student = Student.objects.create(name=name, reg_no=reg_no)

    created_photos = []
    try:
        for i, img_file in enumerate(images):
            # Save uploaded file to StudentPhoto.image using Django File API
            filename = f"{reg_no}_{i}.jpg"
            photo = StudentPhoto(student=student)
            # img_file is an UploadedFile — use File() wrapper
            photo.image.save(filename, File(img_file), save=False)
            photo.save()

            # compute embedding from saved file path
            emb = compute_embedding_from_path(photo.image.path)
            if emb is None:
                # cleanup and abort
                raise ValueError(f"No face detected in image {i+1}")

            photo.embedding = emb
            photo.save()
            created_photos.append(photo)

        # optionally set representative image on Student if none
        if created_photos and not student.image:
            # set first photo as student's image
            first = created_photos[0]
            # copy file into Student.image (point to same path)
            # use Student.image.save with open file
            with open(first.image.path, "rb") as f:
                student.image.save(os.path.basename(first.image.name), File(f), save=True)

        return Response({"message": "Student added successfully", "id": student.id}, status=status.HTTP_201_CREATED)

    except Exception as e:
        # cleanup: delete created photos and student
        for p in created_photos:
            try:
                p.image.delete(save=False)
                p.delete()
            except Exception:
                pass
        student.delete()
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


# ---------------- Mark attendance ----------------
@api_view(["POST"])
def mark_attendance(request):
    """
    Expects form-data:
      - image (single file)  -> key "image"
    Captures frame, computes embedding, matches against all StudentPhoto embeddings using cosine similarity.
    """
    if "image" not in request.FILES:
        return Response({"error": "No image uploaded"}, status=status.HTTP_400_BAD_REQUEST)

    # save a temporary file
    temp_path = os.path.join(MEDIA_ROOT, "temp_attendance.jpg")
    try:
        with open(temp_path, "wb+") as f:
            for chunk in request.FILES["image"].chunks():
                f.write(chunk)

        frame_emb = compute_embedding_from_path(temp_path)
        if frame_emb is None:
            return Response({"error": "No face detected in the uploaded frame"}, status=status.HTTP_400_BAD_REQUEST)

        frame_vec = normalize(frame_emb)

        # iterate through all student photos that have embeddings
        photos = StudentPhoto.objects.exclude(embedding=None).select_related("student")
        best_sim = -1.0
        best_student = None

        for photo in photos:
            try:
                s_emb = photo.embedding
                sim = cosine_similarity(frame_vec, s_emb)
            except Exception:
                continue

            if sim > best_sim:
                best_sim = sim
                best_student = photo.student

        # tune this threshold for your data. Typical starting value: 0.5 - 0.65
        SIM_THRESHOLD = 0.55

        if best_student is None or best_sim < SIM_THRESHOLD:
            return Response({"error": "Face not recognized", "best_similarity": best_sim}, status=status.HTTP_400_BAD_REQUEST)

        # avoid duplicate marking for same day
        today = now().date()
        if not Attendance.objects.filter(student=best_student, timestamp__date=today).exists():
            Attendance.objects.create(student=best_student)

        return Response({
            "message": "Attendance marked",
            "student": best_student.name,
            "reg_no": best_student.reg_no,
            "similarity": float(best_sim)
        })

    finally:
        # cleanup temp file if exists
        try:
            if os.path.exists(temp_path):
                os.remove(temp_path)
        except Exception:
            pass


# ---------------- List students ----------------
@api_view(["GET"])
def list_students(request):
    """
    Returns all students with representative image URL and photos.
    """
    students = Student.objects.all().order_by("id")
    serializer = StudentSerializer(students, many=True, context={"request": request})
    return Response(serializer.data)


# ---------------- Attendance list ----------------
@api_view(["GET"])
def attendance_list(request):
    records = Attendance.objects.select_related("student").order_by("-timestamp")
    data = []
    for r in records:
        data.append({
            "id": r.id,
            "student_id": r.student.id,
            "student_name": r.student.name,
            "reg_no": r.student.reg_no,
            "timestamp": r.timestamp,
            "status": r.status,
        })
    return Response(data)


# ---------------- Delete student ----------------
@api_view(["DELETE"])
def delete_student(request, id):
    try:
        student = Student.objects.get(id=id)
    except Student.DoesNotExist:
        return Response({"error": "Student not found"}, status=status.HTTP_404_NOT_FOUND)

    # delete student photos files
    photos = student.photos.all()
    for p in photos:
        try:
            p.image.delete(save=False)
            p.delete()
        except Exception:
            pass

    # delete representative image
    try:
        if student.image:
            student.image.delete(save=False)
    except Exception:
        pass

    student.delete()
    return Response({"message": "Student deleted successfully"})


# ---------------- Update student (name/reg_no and optional additional images) ----------------
@api_view(["PUT", "PATCH"])
def update_student(request, id):
    try:
        student = Student.objects.get(id=id)
    except Student.DoesNotExist:
        return Response({"error": "Student not found"}, status=status.HTTP_404_NOT_FOUND)

    # update basic fields
    student.name = request.data.get("name", student.name)
    student.reg_no = request.data.get("reg_no", student.reg_no)
    student.save()

    # if additional images are provided, save them (key: images)
    images = request.FILES.getlist("images")
    created = []
    if images:
        try:
            for i, img_file in enumerate(images):
                filename = f"{student.reg_no}_extra_{i}.jpg"
                photo = StudentPhoto(student=student)
                photo.image.save(filename, File(img_file), save=False)
                photo.save()

                emb = compute_embedding_from_path(photo.image.path)
                if emb is None:
                    raise ValueError("No face detected in one of the new images")

                photo.embedding = emb
                photo.save()
                created.append(photo)

            # if no representative student.image set, assign first new photo
            if not student.image and created:
                with open(created[0].image.path, "rb") as f:
                    student.image.save(os.path.basename(created[0].image.name), File(f), save=True)

        except Exception as e:
            # rollback any created photos on failure
            for p in created:
                try:
                    p.image.delete(save=False)
                    p.delete()
                except Exception:
                    pass
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    return Response({"message": "Student updated successfully"})


# ---------------- Dashboard stats ----------------
@api_view(["GET"])
def dashboard_stats(request):
    total_students = Student.objects.count()
    today = now().date()
    present = Attendance.objects.filter(timestamp__date=today).count()
    absent = total_students - present
    return Response({
        "total_students": total_students,
        "present_today": present,
        "absent_today": absent,
    })

# ------------- MULTI-FACE ANALYSIS API -------------
@api_view(["POST"])
def analyze_faces(request):
    """
    Receives frame via 'frame' file,
    detects faces, compares embeddings with StudentPhoto,
    returns bbox + name + matched,
    optionally marks attendance.
    """
    from .models import StudentPhoto, Attendance
    import cv2
    import numpy as np
    from django.utils.timezone import now

    if "frame" not in request.FILES:
        return Response({"faces": []})

    # Convert uploaded file to image
    frame_file = request.FILES["frame"]
    npimg = np.frombuffer(frame_file.read(), np.uint8)
    img = cv2.imdecode(npimg, cv2.IMREAD_COLOR)

    # Use global app (avoid loading each time)
    global app  # the same app as mark_attendance

    faces_detected = app.get(img)
    results = []

    for face in faces_detected:
        emb = face.embedding
        bbox = [int(face.bbox[0]), int(face.bbox[1]), int(face.bbox[2]), int(face.bbox[3])]

        # Normalize embedding
        emb_norm = emb / np.linalg.norm(emb)

        # Compare with all student photos
        photos = StudentPhoto.objects.exclude(embedding=None).select_related("student")
        best_sim = -1.0
        best_student = None

        for photo in photos:
            photo_emb = np.array(photo.embedding)
            photo_emb_norm = photo_emb / np.linalg.norm(photo_emb)
            sim = np.dot(emb_norm, photo_emb_norm)

            if sim > best_sim:
                best_sim = sim
                best_student = photo.student

        # Threshold for recognition
        THRESHOLD = 0.55

        if best_student and best_sim >= THRESHOLD:
            name = best_student.name
            matched = True

            # mark attendance once per day
            today = now().date()
            if not Attendance.objects.filter(student=best_student, timestamp__date=today).exists():
                Attendance.objects.create(student=best_student)

        else:
            name = "Unknown"
            matched = False

        results.append({
            "bbox": bbox,
            "name": name,
            "matched": matched,
            "similarity": float(best_sim)
        })

    return Response({"faces": results})
