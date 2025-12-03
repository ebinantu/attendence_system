from django.urls import path
from . import views
from . import admin_views
from . import window_views
from . import download_views

urlpatterns = [
    path('mark/', views.mark_attendance, name='mark_attendance'),
    path('students/add/', views.add_student, name='add_student'),
    path('students/<int:id>/update/', views.update_student, name='update_student'),
    path('students/<int:id>/delete/', views.delete_student, name='delete_student'),
    path('students/', views.list_students, name='list_students'),

    path('attendance/mark/', views.mark_attendance),
    path('attendance/', views.attendance_list),

    path('dashboard/stats/', views.dashboard_stats),
    path('face/analyze/', views.analyze_faces),
    
    # Student module endpoints
    path('student/login/', views.student_login),
    path('student/quick-attendance/', views.quick_mark_attendance),
    path('student/dashboard/', views.student_dashboard),
    path('student/attendance-history/', views.student_attendance_history),
    path('student/special-entry/', views.submit_special_entry),
    path('student/special-entries/', views.student_special_entries),
    
    # Admin module endpoints
    path('admin/special-entries/', admin_views.admin_special_entries),
    path('admin/special-entry/<int:entry_id>/approve/', admin_views.approve_special_entry),
    path('admin/special-entry/<int:entry_id>/reject/', admin_views.reject_special_entry),
    path('admin/attendance/download/', download_views.download_attendance),
    
    # Attendance window endpoints
    path('admin/attendance-window/', window_views.get_attendance_window),
    path('admin/attendance-window/update/', window_views.update_attendance_window),
    path('attendance-window/check/', window_views.check_attendance_window),
]
