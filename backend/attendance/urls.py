from django.urls import path
from . import views

urlpatterns = [
    path('students/add/', views.add_student),
    path('students/', views.list_students),
    path('students/<int:id>/delete/', views.delete_student),
    path('students/<int:id>/update/', views.update_student),

    path('attendance/mark/', views.mark_attendance),
    path('attendance/', views.attendance_list),

    path('dashboard/stats/', views.dashboard_stats),
    path('face/analyze/', views.analyze_faces),

]
