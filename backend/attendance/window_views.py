from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from .models import AttendanceWindow
from datetime import datetime, time as datetime_time


@api_view(['GET'])
def get_attendance_window(request):
    """
    Get the current active attendance window settings
    """
    try:
        # Get the first active window (you can extend this for multiple windows)
        window = AttendanceWindow.objects.filter(is_active=True).first()
        
        if not window:
            # Create default window if none exists
            window = AttendanceWindow.objects.create(
                name="Default Session",
                start_time=datetime_time(8, 0),  # 8:00 AM
                end_time=datetime_time(10, 0),   # 10:00 AM
                grace_period_minutes=15,
                is_active=True,
                days_of_week="0,1,2,3,4"  # Monday to Friday
            )
        
        return Response({
            'id': window.id,
            'name': window.name,
            'start_time': window.start_time.strftime('%H:%M'),
            'end_time': window.end_time.strftime('%H:%M'),
            'grace_period_minutes': window.grace_period_minutes,
            'is_active': window.is_active,
            'days_of_week': window.days_of_week
        })
    except Exception as e:
        return Response({'error': str(e)}, status=500)


@api_view(['POST'])
def update_attendance_window(request):
    """
    Update attendance window settings
    Expects: start_time, end_time, grace_period_minutes, is_active
    """
    try:
        # Get the first window (active or not)
        window = AttendanceWindow.objects.first()
        
        if not window:
            # Create default window if none exists
            window = AttendanceWindow.objects.create(
                name="Default Session",
                start_time=datetime_time(8, 0),
                end_time=datetime_time(10, 0),
                grace_period_minutes=15,
                is_active=True,
                days_of_week="0,1,2,3,4"
            )
        
        # Update fields
        if 'start_time' in request.data:
            window.start_time = request.data['start_time']
        if 'end_time' in request.data:
            window.end_time = request.data['end_time']
        if 'grace_period_minutes' in request.data:
            window.grace_period_minutes = request.data['grace_period_minutes']
        if 'is_active' in request.data:
            window.is_active = request.data['is_active']
        if 'days_of_week' in request.data:
            window.days_of_week = request.data['days_of_week']
            
        window.save()
        
        # Refresh from database to get proper time objects
        window.refresh_from_db()
        
        return Response({
            'success': True,
            'message': 'Attendance window updated successfully',
            'window': {
                'start_time': window.start_time.strftime('%H:%M') if hasattr(window.start_time, 'strftime') else window.start_time,
                'end_time': window.end_time.strftime('%H:%M') if hasattr(window.end_time, 'strftime') else window.end_time,
                'grace_period_minutes': window.grace_period_minutes,
                'is_active': window.is_active
            }
        })
    except Exception as e:
        import traceback
        traceback.print_exc()  # Print full error to console
        return Response({'error': str(e)}, status=500)


@api_view(['GET'])
def check_attendance_window(request):
    """
    Check if current time is within the attendance window
    Returns: is_open, can_mark_attendance, message
    """
    try:
        window = AttendanceWindow.objects.filter(is_active=True).first()
        
        if not window:
            return Response({
                'is_open': True,
                'can_mark_attendance': True,
                'message': 'No attendance window configured. Attendance can be marked anytime.',
                'window_disabled': True
            })
        
        if not window.is_active:
            return Response({
                'is_open': False,
                'can_mark_attendance': False,
                'message': 'Attendance window is currently disabled.',
                'window_disabled': True
            })
        
        # Check current time
        now = timezone.localtime(timezone.now())
        current_time = now.time()
        current_day = now.weekday()  # 0=Monday, 6=Sunday
        
        # Check if today is an allowed day
        allowed_days = [int(d) for d in window.days_of_week.split(',')]
        if current_day not in allowed_days:
            return Response({
                'is_open': False,
                'can_mark_attendance': False,
                'message': 'Attendance cannot be marked today.',
                'reason': 'Not an attendance day'
            })
        
        # Check if within time window
        if window.start_time <= current_time <= window.end_time:
            # Within window - check if late
            grace_end = datetime.combine(now.date(), window.start_time)
            grace_end = grace_end.replace(
                minute=grace_end.minute + window.grace_period_minutes
            ).time()
            
            is_late = current_time > grace_end
            
            return Response({
                'is_open': True,
                'can_mark_attendance': True,
                'is_late': is_late,
                'message': 'You are within the attendance window.',
                'window': {
                    'start_time': window.start_time.strftime('%H:%M'),
                    'end_time': window.end_time.strftime('%H:%M'),
                }
            })
        else:
            # Outside window
            if current_time < window.start_time:
                message = f"Attendance window opens at {window.start_time.strftime('%I:%M %p')}"
            else:
                message = f"Attendance window closed at {window.end_time.strftime('%I:%M %p')}"
            
            return Response({
                'is_open': False,
                'can_mark_attendance': False,
                'message': message,
                'window': {
                    'start_time': window.start_time.strftime('%H:%M'),
                    'end_time': window.end_time.strftime('%H:%M'),
                }
            })
            
    except Exception as e:
        return Response({'error': str(e)}, status=500)
