from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from .models import Teacher, Department, Student, Attendance
from .serializers import TeacherSerializer, DepartmentSerializer, StudentSerializer


# ==================== DEPARTMENT ENDPOINTS ====================

@api_view(['GET'])
def list_departments(request):
    """List all departments"""
    departments = Department.objects.all()
    serializer = DepartmentSerializer(departments, many=True)
    return Response(serializer.data)


@api_view(['POST'])
def add_department(request):
    """Create a new department (admin only)"""
    serializer = DepartmentSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def get_department(request, id):
    """Get department details"""
    try:
        department = Department.objects.get(id=id)
        serializer = DepartmentSerializer(department)
        return Response(serializer.data)
    except Department.DoesNotExist:
        return Response({'error': 'Department not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['PUT'])
def update_department(request, id):
    """Update department (admin only)"""
    try:
        department = Department.objects.get(id=id)
        serializer = DepartmentSerializer(department, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Department.DoesNotExist:
        return Response({'error': 'Department not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
def delete_department(request, id):
    """Delete department (admin only)"""
    try:
        department = Department.objects.get(id=id)
        department.delete()
        return Response({'success': True, 'message': 'Department deleted'})
    except Department.DoesNotExist:
        return Response({'error': 'Department not found'}, status=status.HTTP_404_NOT_FOUND)


# ==================== TEACHER CRUD ENDPOINTS (ADMIN) ====================

@api_view(['GET'])
def list_teachers(request):
    """List all teachers (admin only)"""
    teachers = Teacher.objects.select_related('department').all()
    serializer = TeacherSerializer(teachers, many=True)
    return Response(serializer.data)


@api_view(['POST'])
def add_teacher(request):
    """Create a new teacher (admin only)"""
    serializer = TeacherSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def get_teacher(request, id):
    """Get teacher details"""
    try:
        teacher = Teacher.objects.select_related('department').get(id=id)
        serializer = TeacherSerializer(teacher)
        return Response(serializer.data)
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['PUT'])
def update_teacher(request, id):
    """Update teacher (admin only)"""
    try:
        teacher = Teacher.objects.get(id=id)
        serializer = TeacherSerializer(teacher, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
def delete_teacher(request, id):
    """Delete teacher (admin only)"""
    try:
        teacher = Teacher.objects.get(id=id)
        teacher.delete()
        return Response({'success': True, 'message': 'Teacher deleted'})
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
def get_teacher_students(request, id):
    """Get students assigned to a specific teacher (admin can view)"""
    try:
        teacher = Teacher.objects.get(id=id)
        students = teacher.students.all()
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)


# ==================== TEACHER AUTHENTICATION ====================

@api_view(['POST'])
def teacher_login(request):
    """Teacher login with username and password"""
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.select_related('department').get(username=username, is_active=True)
        
        if teacher.check_password(password):
            # Return teacher info and simple token (teacher_id for now)
            serializer = TeacherSerializer(teacher)
            return Response({
                'success': True,
                'teacher': serializer.data,
                'token': str(teacher.id),  # Simple token for now
                'message': 'Login successful'
            })
        else:
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
    
    except Teacher.DoesNotExist:
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


# ==================== TEACHER DASHBOARD & FEATURES ====================

@api_view(['GET'])
def teacher_dashboard(request):
    """Teacher dashboard statistics"""
    teacher_id = request.GET.get('teacher_id')
    
    if not teacher_id:
        return Response({'error': 'Teacher ID required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.get(id=teacher_id)
        
        # Get students count
        total_students = teacher.students.count()
        
        # Get today's attendance
        today = timezone.now().date()
        today_attendance = Attendance.objects.filter(
            student__teacher=teacher,
            timestamp__date=today
        ).count()
        
        # Get pending special entry requests
        from .models import SpecialEntryRequest
        pending_requests = SpecialEntryRequest.objects.filter(
            student__teacher=teacher,
            status='PENDING'
        ).count()
        
        # Get recent attendance records (last 10)
        recent_attendance = Attendance.objects.filter(
            student__teacher=teacher
        ).select_related('student').order_by('-timestamp')[:10]
        
        from .serializers import AttendanceDetailSerializer
        recent_serializer = AttendanceDetailSerializer(recent_attendance, many=True)
        
        return Response({
            'teacher_name': teacher.name,
            'department': teacher.department.name if teacher.department else 'N/A',
            'total_students': total_students,
            'today_attendance': today_attendance,
            'pending_requests': pending_requests,
            'recent_attendance': recent_serializer.data
        })
    
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
def teacher_todays_attendance(request):
    """Get today's attendance records for teacher's students only"""
    teacher_id = request.GET.get('teacher_id')
    
    if not teacher_id:
        return Response({'error': 'Teacher ID required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.get(id=teacher_id)
        
        # Get today's date
        today = timezone.now().date()
        
        # Get all students assigned to this teacher
        all_students = teacher.students.all().order_by('name')
        
        # Get today's attendance for teacher's students
        todays_attendance = Attendance.objects.filter(
            student__teacher=teacher,
            timestamp__date=today
        ).select_related('student')
        
        # Create a dict of students who marked attendance
        present_student_ids = set(att.student.id for att in todays_attendance)
        
        # Build response with attendance details
        attendance_list = []
        for att in todays_attendance:
            attendance_list.append({
                'id': att.id,
                'student_id': att.student.id,
                'student_name': att.student.name,
                'student_reg_no': att.student.reg_no,
                'timestamp': att.timestamp.isoformat(),
                'entry_type': att.entry_type,
                'is_late': att.is_late
            })
        
        # Build absent students list
        absent_students = []
        for student in all_students:
            if student.id not in present_student_ids:
                absent_students.append({
                    'id': student.id,
                    'name': student.name,
                    'reg_no': student.reg_no
                })
        
        return Response({
            'date': today.isoformat(),
            'total_students': all_students.count(),
            'present_count': len(attendance_list),
            'absent_count': len(absent_students),
            'attendance_records': attendance_list,
            'absent_students': absent_students
        })
    
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
def my_students(request):
    """Get students assigned to logged-in teacher"""
    teacher_id = request.GET.get('teacher_id')
    
    if not teacher_id:
        return Response({'error': 'Teacher ID required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.get(id=teacher_id)
        students = teacher.students.all().order_by('name')
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
def teacher_attendance_history(request):
    """Get attendance history for teacher's students"""
    teacher_id = request.GET.get('teacher_id')
    month = request.GET.get('month')  # Optional
    year = request.GET.get('year')    # Optional
    
    if not teacher_id:
        return Response({'error': 'Teacher ID required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.get(id=teacher_id)
        
        # Get attendance for teacher's students
        records = Attendance.objects.filter(
            student__teacher=teacher
        ).select_related('student', 'attendance_window').order_by('-timestamp')
        
        # Apply filtering if month/year provided
        if year:
            records = records.filter(timestamp__year=int(year))
        if month:
            records = records.filter(timestamp__month=int(month))
        
        from .serializers import AttendanceDetailSerializer
        serializer = AttendanceDetailSerializer(records, many=True)
        return Response(serializer.data)
    
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def teacher_mark_attendance(request):
    """Manually mark attendance for a student (teacher only)"""
    teacher_id = request.data.get('teacher_id')
    student_id = request.data.get('student_id')
    date_str = request.data.get('date')  # Format: YYYY-MM-DD
    time_str = request.data.get('time')  # Format: HH:MM
    notes = request.data.get('notes', '')
    
    if not teacher_id or not student_id or not date_str or not time_str:
        return Response({
            'error': 'Teacher ID, Student ID, date, and time are required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.get(id=teacher_id)
        student = Student.objects.get(id=student_id)
        
        # Verify student belongs to this teacher
        if student.teacher != teacher:
            return Response({
                'error': 'Student not assigned to this teacher'
            }, status=status.HTTP_403_FORBIDDEN)
        
        # Parse date and time
        from datetime import datetime
        import pytz
        
        date_obj = datetime.strptime(date_str, '%Y-%m-%d').date()
        time_obj = datetime.strptime(time_str, '%H:%M').time()
        
        # Combine date and time with timezone
        ist = pytz.timezone('Asia/Kolkata')
        timestamp = ist.localize(datetime.combine(date_obj, time_obj))
        
        # Check if attendance already exists for this date
        existing = Attendance.objects.filter(
            student=student,
            timestamp__date=date_obj
        ).first()
        
        if existing:
            return Response({
                'error': 'Attendance already marked for this date',
                'existing_timestamp': existing.timestamp.isoformat()
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Create attendance record
        attendance = Attendance.objects.create(
            student=student,
            timestamp=timestamp,
            entry_type='MANUAL',
            notes=f"Manually marked by {teacher.name}. {notes}".strip()
        )
        
        return Response({
            'success': True,
            'message': 'Attendance marked successfully',
            'attendance_id': attendance.id,
            'timestamp': attendance.timestamp.isoformat()
        }, status=status.HTTP_201_CREATED)
        
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)
    except Student.DoesNotExist:
        return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)
    except ValueError as e:
        return Response({'error': f'Invalid date/time format: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def teacher_special_entries(request):
    """Get special entry requests for teacher's students"""
    teacher_id = request.GET.get('teacher_id')
    status_filter = request.GET.get('status')  # Optional: PENDING, APPROVED, REJECTED
    
    if not teacher_id:
        return Response({'error': 'Teacher ID required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.get(id=teacher_id)
        
        from .models import SpecialEntryRequest
        from .serializers import SpecialEntryRequestSerializer
        
        # Get special entries for teacher's students
        requests_qs = SpecialEntryRequest.objects.filter(
            student__teacher=teacher
        ).select_related('student').order_by('-created_at')
        
        # Apply status filter if provided
        if status_filter and status_filter in ['PENDING', 'APPROVED', 'REJECTED']:
            requests_qs = requests_qs.filter(status=status_filter)
        
        serializer = SpecialEntryRequestSerializer(requests_qs, many=True)
        return Response(serializer.data)
        
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
def teacher_approve_special_entry(request, entry_id):
    """Approve a special entry request (teacher only)"""
    teacher_id = request.data.get('teacher_id')
    
    if not teacher_id:
        return Response({'error': 'Teacher ID required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.get(id=teacher_id)
        
        from .models import SpecialEntryRequest
        entry = SpecialEntryRequest.objects.select_related('student').get(id=entry_id)
        
        # Verify student belongs to this teacher
        if entry.student.teacher != teacher:
            return Response({
                'error': 'Entry does not belong to your student'
            }, status=status.HTTP_403_FORBIDDEN)
        
        # Check if already processed
        if entry.status != 'PENDING':
            return Response({
                'error': f'Entry already {entry.status.lower()}'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Approve the entry
        entry.status = 'APPROVED'
        entry.reviewed_at = timezone.now()
        entry.save()
        
        # Create attendance record
        Attendance.objects.create(
            student=entry.student,
            timestamp=entry.date,
            entry_type='SPECIAL',
            notes=f"Special entry approved by {teacher.name}. Reason: {entry.reason}"
        )
        
        from .serializers import SpecialEntryRequestSerializer
        serializer = SpecialEntryRequestSerializer(entry)
        return Response({
            'success': True,
            'message': 'Special entry approved',
            'entry': serializer.data
        })
        
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        from .models import SpecialEntryRequest
        if not SpecialEntryRequest.objects.filter(id=entry_id).exists():
            return Response({'error': 'Entry not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
def teacher_reject_special_entry(request, entry_id):
    """Reject a special entry request (teacher only)"""
    teacher_id = request.data.get('teacher_id')
    
    if not teacher_id:
        return Response({'error': 'Teacher ID required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.get(id=teacher_id)
        
        from .models import SpecialEntryRequest
        entry = SpecialEntryRequest.objects.select_related('student').get(id=entry_id)
        
        # Verify student belongs to this teacher
        if entry.student.teacher != teacher:
            return Response({
                'error': 'Entry does not belong to your student'
            }, status=status.HTTP_403_FORBIDDEN)
        
        # Check if already processed
        if entry.status != 'PENDING':
            return Response({
                'error': f'Entry already {entry.status.lower()}'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Reject the entry
        entry.status = 'REJECTED'
        entry.reviewed_at = timezone.now()
        entry.save()
        
        from .serializers import SpecialEntryRequestSerializer
        serializer = SpecialEntryRequestSerializer(entry)
        return Response({
            'success': True,
            'message': 'Special entry rejected',
            'entry': serializer.data
        })
        
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        from .models import SpecialEntryRequest
        if not SpecialEntryRequest.objects.filter(id=entry_id).exists():
            return Response({'error': 'Entry not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
