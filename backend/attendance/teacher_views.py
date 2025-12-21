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
