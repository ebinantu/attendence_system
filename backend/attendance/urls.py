# from django.urls import path
# from .views import test_api
# urlpatterns = [path("test/", test_api)]

# from django.urls import path
# from .views import add_student, recognize_image

# urlpatterns = [
#     path("add-student/", add_student),
#     path("recognize/", recognize_image),
# ]

from django.urls import path
from . import views

# urlpatterns = [
#     path('students/add/', views.add_student),
#     path('students/', views.list_students),
# ]

urlpatterns = [
    path('students/add/', views.add_student),
    path('students/', views.list_students),

    path('attendance/mark/', views.mark_attendance),
    path('attendance/', views.attendance_list),
]
