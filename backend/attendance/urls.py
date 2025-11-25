# from django.urls import path
# from .views import test_api
# urlpatterns = [path("test/", test_api)]

from django.urls import path
from .views import add_student, recognize_image

urlpatterns = [
    path("add-student/", add_student),
    path("recognize/", recognize_image),
]

