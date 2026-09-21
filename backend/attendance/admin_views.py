from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
from .models import SpecialEntryRequest, Student
from .serializers import SpecialEntryRequestSerializer



@api_view(['GET'])
def admin_special_entries(request):
    """
    Admin view to get all special entry requests
    """
    entries = SpecialEntryRequest.objects.all().select_related('student').order_by('-created_at')
    serializer = SpecialEntryRequestSerializer(entries, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['POST'])
def approve_special_entry(request, entry_id):
    """
    Approve a special entry request and automatically mark attendance
    """
    try:
        entry = SpecialEntryRequest.objects.get(id=entry_id)
        entry.status = 'APPROVED'
        entry.teacher_remarks = request.data.get('remarks', '')
        entry.reviewed_by = 'Admin'  # In production, use request.user
        entry.reviewed_at = timezone.now()
        entry.save()
        
        # Automatically mark attendance for the approved date
        from .models import Attendance
        from datetime import datetime, time
        
        # Check if attendance already exists for this date
        attendance_exists = Attendance.objects.filter(
            student=entry.student,
            timestamp__date=entry.date
        ).exists()
        
        if not attendance_exists:
            # Create attendance record for the approved date
            # Set timestamp to the date at 9:00 AM (or appropriate time)
            attendance_time = datetime.combine(entry.date, time(9, 0))
            
            Attendance.objects.create(
                student=entry.student,
                timestamp=attendance_time,
                entry_type='SPECIAL',  # Mark as special entry
                is_late=False,  # Approved entries are not marked as late
                special_entry=entry
            )
        
        return Response({
            'success': True, 
            'message': 'Request approved and attendance marked',
            'attendance_created': not attendance_exists
        })
    except SpecialEntryRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=404)
    except Exception as e:
        import traceback
        traceback.print_exc()  # Print full error to console for debugging
        return Response({'error': str(e)}, status=500)


@api_view(['POST'])
def reject_special_entry(request, entry_id):
    """
    Reject a special entry request
    """
    
    try:
        entry = SpecialEntryRequest.objects.get(id=entry_id)
        entry.status = 'REJECTED'
        entry.teacher_remarks = request.data.get('remarks', 'Request rejected')
        entry.reviewed_by = 'Admin'  # In production, use request.user
        entry.reviewed_at = timezone.now()
        entry.save()
        
        return Response({'success': True, 'message': 'Request rejected'})
    except SpecialEntryRequest.DoesNotExist:
        return Response({'error': 'Request not found'}, status=404)
