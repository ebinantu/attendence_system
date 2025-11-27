from rest_framework import serializers
from .models import Student, StudentPhoto

class StudentPhotoSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = StudentPhoto
        fields = ["id", "image"]

    def get_image(self, obj):
        return obj.image.url if obj.image else None


class StudentSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()
    photos = StudentPhotoSerializer(many=True, read_only=True)

    class Meta:
        model = Student
        fields = ["id", "name", "reg_no", "image", "photos"]

    def get_image(self, obj):
        return obj.image.url if obj.image else None
