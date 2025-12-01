from rest_framework import serializers
from .models import Student, StudentPhoto, Attendance, AttendanceWindow, SpecialEntryRequest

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
        fields = ["id", "name", "reg_no", "student_id", "image", "photos", "created_at"]
        extra_kwargs = {'password': {'write_only': True}}

    def get_image(self, obj):
        return obj.image.url if obj.image else None


class AttendanceWindowSerializer(serializers.ModelSerializer):
    class Meta:
        model = AttendanceWindow
        fields = '__all__'


class SpecialEntryRequestSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_reg_no = serializers.CharField(source='student.reg_no', read_only=True)
    attachment_url = serializers.SerializerMethodField()
    
    class Meta:
        model = SpecialEntryRequest
        fields = [
            'id', 'student', 'student_name', 'student_reg_no', 
            'date', 'category', 'reason', 'attachment', 'attachment_url',
            'status', 'teacher_remarks', 'reviewed_by', 'reviewed_at',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['status', 'teacher_remarks', 'reviewed_by', 'reviewed_at']
    
    def get_attachment_url(self, obj):
        if obj.attachment:
            return obj.attachment.url
        return None


class AttendanceDetailSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_reg_no = serializers.CharField(source='student.reg_no', read_only=True)
    window_name = serializers.CharField(source='attendance_window.name', read_only=True)
    
    class Meta:
        model = Attendance
        fields = [
            'id', 'student', 'student_name', 'student_reg_no',
            'timestamp', 'status', 'entry_type', 'is_late',
            'attendance_window', 'window_name', 'special_entry'
        ]
