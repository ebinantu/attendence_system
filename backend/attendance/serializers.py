from rest_framework import serializers
from .models import Student, StudentPhoto, Attendance, AttendanceWindow, SpecialEntryRequest, Department, Teacher


class DepartmentSerializer(serializers.ModelSerializer):
    teachers_count = serializers.SerializerMethodField()
    students_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Department
        fields = ['id', 'name', 'code', 'description', 'is_active', 'created_at', 'teachers_count', 'students_count']
    
    def get_teachers_count(self, obj):
        return obj.teachers.count() if hasattr(obj, 'teachers') else 0
    
    def get_students_count(self, obj):
        return obj.students.count() if hasattr(obj, 'students') else 0


class TeacherSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    students_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Teacher
        fields = [
            'id', 'name', 'email', 'username', 'password', 
            'department', 'department_name', 'phone', 'is_active',
            'created_at', 'updated_at', 'students_count'
        ]
        extra_kwargs = {'password': {'write_only': True}}
    
    def get_students_count(self, obj):
        return obj.students.count() if hasattr(obj, 'students') else 0
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        teacher = Teacher(**validated_data)
        teacher.set_password(password)
        teacher.save()
        return teacher
    
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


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
    department_name = serializers.CharField(source='department.name', read_only=True)
    teacher_name = serializers.CharField(source='teacher.name', read_only=True)

    class Meta:
        model = Student
        fields = [
            "id", "name", "reg_no", "student_id", "image", "photos", 
            "department", "department_name", "teacher", "teacher_name", "created_at"
        ]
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
