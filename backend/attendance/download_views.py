import csv
from datetime import datetime
from django.http import HttpResponse
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Attendance


@api_view(['GET'])
def download_attendance(request):
    """
    Download attendance records as CSV file
    Query params: month (1-12), year (YYYY)
    """
    month = request.GET.get('month')
    year = request.GET.get('year')
    
    # Get filtered records
    records = Attendance.objects.select_related("student", "attendance_window").order_by("timestamp")
    
    # Apply filtering if month/year provided
    if year:
        records = records.filter(timestamp__year=int(year))
    if month:
        records = records.filter(timestamp__month=int(month))
    
    # Create the HttpResponse object with CSV header
    filename = f"attendance_{year or 'all'}_{month or 'all'}.csv"
    response = HttpResponse(content_type='text/csv; charset=utf-8')
    response['Content-Disposition'] = f'attachment; filename="{filename}"'
    
    # Add UTF-8 BOM for Excel compatibility
    response.write('\ufeff')
    
    # Create CSV writer
    writer = csv.writer(response)
    
    # Write header row with proper column names
    writer.writerow([
        'S.No',
        'Student Name',
        'Registration Number',
        'Student ID',
        'Date',
        'Time',
        'Day',
        'Entry Type',
        'Status',
        'Late Entry',
        'Window'
    ])
    
    # Write data rows
    for index, record in enumerate(records, start=1):
        # Format entry type for readability
        entry_type_display = {
            'ON_TIME': 'On Time',
            'LATE': 'Late',
            'SPECIAL': 'Special Entry'
        }.get(record.entry_type, record.entry_type)
        
        writer.writerow([
            index,
            record.student.name,
            record.student.reg_no,
            record.student.student_id or 'N/A',
            record.timestamp.strftime('%d-%m-%Y'),  # DD-MM-YYYY format
            record.timestamp.strftime('%I:%M %p'),   # 12-hour format with AM/PM
            record.timestamp.strftime('%A'),         # Day name
            entry_type_display,
            record.status,
            'Yes' if record.is_late else 'No',
            record.attendance_window.name if record.attendance_window else 'N/A'
        ])
    
    return response
