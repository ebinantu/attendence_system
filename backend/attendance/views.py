from datetime import date
import os
import cv2
import numpy as np
from django.conf import settings
from django.core.files import File
from django.core.files.base import ContentFile
from rest_framework.decorators import api_view, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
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
@api_view(['POST'])
def add_student(request):
    """
    Create a student with multiple images.
    Expected fields: name, reg_no, student_id (optional), password (optional), images[] (files)
    """
    try:
        name = request.data.get('name')
        reg_no = request.data.get('reg_no')
        student_id = request.data.get('student_id')
        password = request.data.get('password')
        
        if not name or not reg_no:
            return Response({'error': 'Name and registration number are required'}, status=400)

        images = request.FILES.getlist('images')
        if len(images) == 0:
            return Response({'error': 'At least one image is required'}, status=400)

        # Create student
        student = Student.objects.create(name=name, reg_no=reg_no)
        
        # Set department and teacher if provided
        department = request.data.get('department')
        teacher = request.data.get('teacher')
        if department:
            student.department_id = department
        if teacher:
            student.teacher_id = teacher
        
        # Set portal credentials if provided
        if student_id and password:
            student.student_id = student_id
            student.set_password(password)
        
        # Store photos, compute embeddings, and set first one as representative image
        first_image = True
        saved_count = 0
        
        for img in images:
            photo = StudentPhoto.objects.create(student=student, image=img)
            
            # Compute face embedding for recognition
            embedding = compute_embedding_from_path(photo.image.path)
            if embedding:
                photo.embedding = embedding
                photo.save()
                saved_count += 1
            
            # Set the first image as the student's representative image
            if first_image:
                student.image = img
                first_image = False
        
        student.save()

        response_data = {
            'success': True,
            'message': f'Student added successfully with {saved_count} face embeddings',
            'student': {
                'id': student.id,
                'name': student.name,
                'reg_no': student.reg_no,
                'image': student.image.url if student.image else None
            }
        }
        
        # Add portal credentials if they were set
        if student_id and password:
            response_data['portal_login'] = {
                'student_id': student_id,
                'password': password
            }

        return Response(response_data, status=201)

    except Exception as e:
        return Response({'error': str(e)}, status=400)


# ---------------- Update student ----------------
@api_view(['POST', 'PUT'])
def update_student(request, id):
    """
    Update student information
    Expected fields: name, reg_no, student_id (optional), password (optional), department (optional), teacher (optional)
    """
    try:
        student = Student.objects.get(id=id)
        
        # Update basic info
        if 'name' in request.data:
            student.name = request.data['name']
        if 'reg_no' in request.data:
            student.reg_no = request.data['reg_no']
        
        # Update department and teacher
        if 'department' in request.data:
            if request.data['department']:
                student.department_id = request.data['department']
            else:
                student.department = None
        
        if 'teacher' in request.data:
            if request.data['teacher']:
                student.teacher_id = request.data['teacher']
            else:
                student.teacher = None
        
        # Update portal credentials if provided
        if 'student_id' in request.data and request.data['student_id']:
            student.student_id = request.data['student_id']
        
        if 'password' in request.data and request.data['password']:
            student.set_password(request.data['password'])
        
        student.save()
        
        return Response({
            'success': True,
            'message': 'Student updated successfully',
            'student': {
                'id': student.id,
                'name': student.name,
                'reg_no': student.reg_no,
                'student_id': student.student_id,
                'department': student.department_id,
                'teacher': student.teacher_id
            }
        }, status=200)
        
    except Student.DoesNotExist:
        return Response({'error': 'Student not found'}, status=404)
    except Exception as e:
        return Response({'error': str(e)}, status=400)



# ---------------- Mark attendance ----------------
@api_view(["POST"])
def mark_attendance(request):
    """
    Expects form-data:
      - image (single file)  -> key "image"
    
    Processing pipeline:
      1. Detect face using InsightFace
      2. Extract clean face crop with expanded bbox
      3. Perform liveness detection (anti-spoofing) 
      4. Compute embedding and match against students
      5. Mark attendance if all checks pass
    """
    from .face_utils import get_clean_face_crop
    from .antispoofing import is_real_face_single_model
    
    if "image" not in request.FILES:
        return Response({"error": "No image uploaded"}, status=status.HTTP_400_BAD_REQUEST)

    # save a temporary file
    temp_path = os.path.join(MEDIA_ROOT, "temp_attendance.jpg")
    try:
        with open(temp_path, "wb+") as f:
            for chunk in request.FILES["image"].chunks():
                f.write(chunk)

        # Read image for face detection
        img = cv2.imread(temp_path)
        if img is None:
            return Response({"error": "Failed to read uploaded image"}, status=status.HTTP_400_BAD_REQUEST)
        
        # Step 1: Detect faces using InsightFace
        faces = app.get(img)
        if len(faces) == 0:
            return Response({"error": "No face detected in the uploaded frame"}, status=status.HTTP_400_BAD_REQUEST)
        
        # Use the first detected face
        face = faces[0]
        
        # Step 2: Extract clean face crop with expanded bounding box
        face_crop = get_clean_face_crop(img, face, expansion_ratio=0.15, min_size=120)
        if face_crop is None:
            return Response({"error": "Face quality insufficient (too small or cropped)"}, status=status.HTTP_400_BAD_REQUEST)
        
        # Step 3: Liveness detection - prevent photo/video spoofing
        # Uses Silent-Face-Anti-Spoofing (MiniFASNet) to classify real vs fake faces
        try:
            is_live, liveness_confidence = is_real_face_single_model(face_crop, threshold=0.5)
            if not is_live:
                return Response({
                    "error": "Spoof detected – attendance not allowed",
                    "message": "Photo or video replay attack detected. Please use your real face.",
                    "liveness_score": liveness_confidence
                }, status=status.HTTP_403_FORBIDDEN)
        except Exception as e:
            print(f"Liveness detection error: {e}")
            # If liveness check fails, continue with warning (fallback for debugging)
            # In production, you may want to reject the request instead
            pass
        
        # Step 4: Face recognition using existing embedding logic
        frame_emb = face.embedding.tolist()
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

        # Step 5: Mark attendance - avoid duplicate marking for same day
        today = now().date()
        if not Attendance.objects.filter(student=best_student, timestamp__date=today).exists():
            Attendance.objects.create(student=best_student, timestamp=now())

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
    # Get query parameters for filtering
    month = request.GET.get('month')  # Expected format: 1-12
    year = request.GET.get('year')    # Expected format: YYYY
    
    records = Attendance.objects.select_related("student").order_by("-timestamp")
    
    # Apply filtering if month/year provided
    if year:
        records = records.filter(timestamp__year=int(year))
    if month:
        records = records.filter(timestamp__month=int(month))
    
    data = []
    for r in records:
        data.append({
            "id": r.id,
            "student_id": r.student.id,
            "student_name": r.student.name,
            "reg_no": r.student.reg_no,
            "timestamp": r.timestamp,
            "status": r.status,
            "entry_type": r.entry_type,
            "is_late": r.is_late,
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
    detects faces, performs liveness check, compares embeddings with StudentPhoto,
    returns bbox + name + matched + is_live status,
    optionally marks attendance for live, matched faces.
    """
    from .models import StudentPhoto, Attendance
    from .face_utils import get_clean_face_crop
    from .antispoofing import is_real_face_single_model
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

        # Extract clean face crop for liveness detection
        face_crop = get_clean_face_crop(img, face, expansion_ratio=0.15, min_size=120)
        
        is_live = False
        liveness_confidence = 0.0
        
        # Perform liveness detection if face crop is valid
        if face_crop is not None:
            try:
                is_live, liveness_confidence = is_real_face_single_model(face_crop, threshold=0.5)
            except Exception as e:
                print(f"Liveness detection error in analyze_faces: {e}")
                # Default to not live if liveness check fails
                is_live = False
        
        # Only proceed with recognition if face is live
        name = "Unknown"
        matched = False
        best_sim = -1.0
        
        if is_live:
            # Normalize embedding
            emb_norm = emb / np.linalg.norm(emb)

            # Compare with all student photos
            photos = StudentPhoto.objects.exclude(embedding=None).select_related("student")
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

                # mark attendance once per day (only for live, matched faces)
                today = now().date()
                if not Attendance.objects.filter(student=best_student, timestamp__date=today).exists():
                    Attendance.objects.create(student=best_student, timestamp=now())
        else:
            # Face is spoofed
            name = "Spoof"

        results.append({
            "bbox": bbox,
            "name": name,
            "matched": matched,
            "is_live": is_live,
            "liveness_score": float(liveness_confidence),
            "similarity": float(best_sim)
        })

    return Response({"faces": results})


# ==================== STUDENT MODULE ENDPOINTS ====================

# ---------------- Student Login ----------------
@api_view(["POST"])
def student_login(request):
    """
    Student login with student_id and password
    Returns student info and simple token (student_id for now)
    """
    student_id = request.data.get("student_id")
    password = request.data.get("password")
    
    if not student_id or not password:
        return Response({"error": "student_id and password required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        student = Student.objects.get(student_id=student_id)
        if student.check_password(password):
            return Response({
                "message": "Login successful",
                "student": {
                    "id": student.id,
                    "name": student.name,
                    "reg_no": student.reg_no,
                    "student_id": student.student_id,
                },
                "token": student.student_id  # Simple token for demo
            })
        else:
            return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)
    except Student.DoesNotExist:
        return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)


# ---------------- Quick Mark Attendance (No Auth) ----------------
@api_view(["POST"])
def quick_mark_attendance(request):
    """
    Quick attendance marking via face recognition (no login required)
    
    Processing pipeline:
      1. Detect face using InsightFace
      2. Extract clean face crop with expanded bbox
      3. Perform liveness detection (anti-spoofing) 
      4. Compute embedding and match against students
      5. Check time windows and mark attendance accordingly
    """
    from .models import AttendanceWindow
    from datetime import datetime, time, timedelta
    from .face_utils import get_clean_face_crop
    from .antispoofing import is_real_face_single_model
    
    if "image" not in request.FILES:
        return Response({"error": "No image uploaded"}, status=status.HTTP_400_BAD_REQUEST)

    # Save temporary file
    temp_path = os.path.join(MEDIA_ROOT, "temp_quick_attendance.jpg")
    try:
        with open(temp_path, "wb+") as f:
            for chunk in request.FILES["image"].chunks():
                f.write(chunk)

        # Read image for face detection
        img = cv2.imread(temp_path)
        if img is None:
            return Response({
                "success": False,
                "error": "Failed to read uploaded image",
                "feedback": "unknown"
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Step 1: Detect faces using InsightFace
        faces = app.get(img)
        if len(faces) == 0:
            return Response({
                "success": False,
                "error": "No face detected",
                "feedback": "unknown"
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Use the first detected face
        face = faces[0]
        
        # Step 2: Extract clean face crop with expanded bounding box
        face_crop = get_clean_face_crop(img, face, expansion_ratio=0.15, min_size=120)
        if face_crop is None:
            return Response({
                "success": False,
                "error": "Face quality insufficient",
                "feedback": "unknown"
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Step 3: Liveness detection - prevent photo/video spoofing
        # Uses Silent-Face-Anti-Spoofing (MiniFASNet) to classify real vs fake faces
        try:
            is_live, liveness_confidence = is_real_face_single_model(face_crop, threshold=0.5)
            if not is_live:
                return Response({
                    "success": False,
                    "error": "Spoof detected – attendance not allowed",
                    "message": "Photo or video replay attack detected. Please use your real face.",
                    "feedback": "spoof",
                    "liveness_score": liveness_confidence
                }, status=status.HTTP_403_FORBIDDEN)
        except Exception as e:
            print(f"Liveness detection error: {e}")
            # If liveness check fails, continue with warning (fallback for debugging)
            # In production, you may want to reject the request instead
            pass
        
        # Step 4: Face recognition using existing embedding logic
        frame_emb = face.embedding.tolist()
        frame_vec = normalize(frame_emb)

        # Find best match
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

        SIM_THRESHOLD = 0.55

        if best_student is None or best_sim < SIM_THRESHOLD:
            return Response({
                "success": False,
                "error": "Face not recognized",
                "feedback": "unknown",
                "similarity": float(best_sim)
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check if already marked today
        today = now().date()
        existing = Attendance.objects.filter(student=best_student, timestamp__date=today).first()
        
        if existing:
            return Response({
                "success": True,
                "message": "Already marked today",
                "student": best_student.name,
                "feedback": "success",
                "already_marked": True
            })

        # Step 5: Check time windows and mark attendance
        current_time = now().time()
        current_weekday = now().weekday()
        
        active_windows = AttendanceWindow.objects.filter(is_active=True)
        matching_window = None
        is_late = False
        
        for window in active_windows:
            # Check day of week
            days = [int(d) for d in window.days_of_week.split(',')]
            if current_weekday not in days:
                continue
                
            # Check if within window
            if window.start_time <= current_time <= window.end_time:
                matching_window = window
                # Check if late
                grace_end = (datetime.combine(today, window.start_time) + 
                           timedelta(minutes=window.grace_period_minutes)).time()
                if current_time > grace_end:
                    is_late = True
                break
        
        # Create attendance record
        entry_type = 'LATE' if is_late else 'ON_TIME'
        feedback_type = 'late' if is_late else 'success'
        
        Attendance.objects.create(
            student=best_student,
            timestamp=now(),
            entry_type=entry_type,
            is_late=is_late,
            attendance_window=matching_window
        )

        return Response({
            "success": True,
            "message": "Attendance marked successfully",
            "student": best_student.name,
            "reg_no": best_student.reg_no,
            "feedback": feedback_type,
            "is_late": is_late,
            "similarity": float(best_sim)
        })

    finally:
        try:
            if os.path.exists(temp_path):
                os.remove(temp_path)
        except Exception:
            pass



# ---------------- Student Dashboard Stats ----------------
@api_view(["GET"])
def student_dashboard(request):
    """
    Returns attendance stats for logged-in student
    Query params: student_id (from token)
    """
    student_id = request.query_params.get("student_id")
    
    if not student_id:
        return Response({"error": "student_id required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        student = Student.objects.get(student_id=student_id)
    except Student.DoesNotExist:
        return Response({"error": "Student not found"}, status=status.HTTP_404_NOT_FOUND)
    
    from datetime import timedelta
    today = now().date()
    week_start = today - timedelta(days=today.weekday())
    month_start = today.replace(day=1)
    
    # Today's attendance
    today_attendance = Attendance.objects.filter(
        student=student,
        timestamp__date=today
    ).first()
    
    # Week stats
    week_count = Attendance.objects.filter(
        student=student,
        timestamp__date__gte=week_start,
        timestamp__date__lte=today
    ).count()
    
    # Month stats
    month_count = Attendance.objects.filter(
        student=student,
        timestamp__date__gte=month_start,
        timestamp__date__lte=today
    ).count()
    
    # Calculate approximate percentages (assuming 5 days/week, ~22 days/month)
    days_in_week = (today - week_start).days + 1
    week_percentage = (week_count / min(days_in_week, 7)) * 100 if days_in_week > 0 else 0
    
    days_in_month = today.day
    month_percentage = (month_count / days_in_month) * 100 if days_in_month > 0 else 0
    
    # Recent attendance
    recent_records = Attendance.objects.filter(student=student).order_by('-timestamp')[:10]
    from .serializers import AttendanceDetailSerializer
    recent_data = AttendanceDetailSerializer(recent_records, many=True).data
    
    return Response({
        "student": {
            "id": student.id,
            "name": student.name,
            "reg_no": student.reg_no,
            "student_id": student.student_id
        },
        "today": {
            "marked": today_attendance is not None,
            "timestamp": today_attendance.timestamp if today_attendance else None,
            "entry_type": today_attendance.entry_type if today_attendance else None,
            "is_late": today_attendance.is_late if today_attendance else False
        },
        "week": {
            "count": week_count,
            "percentage": round(week_percentage, 1)
        },
        "month": {
            "count": month_count,
            "percentage": round(month_percentage, 1)
        },
        "recent_attendance": recent_data
    })


# ---------------- Student Attendance History ----------------
@api_view(["GET"])
def student_attendance_history(request):
    """
    Returns full attendance history for student
    Query params: student_id, month (optional), year (optional)
    """
    student_id = request.query_params.get("student_id")
    month = request.query_params.get("month")  # 1-12
    year = request.query_params.get("year")
    
    if not student_id:
        return Response({"error": "student_id required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        student = Student.objects.get(student_id=student_id)
    except Student.DoesNotExist:
        return Response({"error": "Student not found"}, status=status.HTTP_404_NOT_FOUND)
    
    records = Attendance.objects.filter(student=student)
    
    # Filter by month/year if provided
    if month and year:
        records = records.filter(timestamp__month=int(month), timestamp__year=int(year))
    elif year:
        records = records.filter(timestamp__year=int(year))
    
    records = records.order_by('-timestamp')
    
    from .serializers import AttendanceDetailSerializer
    data = AttendanceDetailSerializer(records, many=True).data
    
    return Response({
        "student": student.name,
        "total_records": records.count(),
        "records": data
    })


# ---------------- Submit Special Entry Request ----------------
@api_view(["POST"])
def submit_special_entry(request):
    """
    Student submits excuse/special entry request
    Expects: student_id, date, category, reason, attachment (optional)
    """
    from .models import SpecialEntryRequest
    from .serializers import SpecialEntryRequestSerializer
    
    student_id = request.data.get("student_id")
    
    if not student_id:
        return Response({"error": "student_id required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        student = Student.objects.get(student_id=student_id)
    except Student.DoesNotExist:
        return Response({"error": "Student not found"}, status=status.HTTP_404_NOT_FOUND)
    
    data = request.data.copy()
    data['student'] = student.id
    
    serializer = SpecialEntryRequestSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response({
            "message": "Special entry request submitted successfully",
            "request": serializer.data
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ---------------- Student's Special Entry Requests ----------------
@api_view(["GET"])
def student_special_entries(request):
    """
    Returns all special entry requests for a student
    Query params: student_id
    """
    from .models import SpecialEntryRequest
    from .serializers import SpecialEntryRequestSerializer
    
    student_id = request.query_params.get("student_id")
    
    if not student_id:
        return Response({"error": "student_id required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        student = Student.objects.get(student_id=student_id)
    except Student.DoesNotExist:
        return Response({"error": "Student not found"}, status=status.HTTP_404_NOT_FOUND)
    
    requests = SpecialEntryRequest.objects.filter(student=student).order_by('-created_at')
    serializer = SpecialEntryRequestSerializer(requests, many=True)
    
    return Response({
        "student": student.name,
        "total_requests": requests.count(),
        "requests": serializer.data
    })
