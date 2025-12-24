// src/pages/teacher/TeacherMarkAttendance.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function TeacherMarkAttendance() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [teacherId, setTeacherId] = useState(null);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        studentId: '',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toTimeString().slice(0, 5),
        notes: ''
    });

    useEffect(() => {
        const teacherData = localStorage.getItem('teacherData');
        const teacherToken = localStorage.getItem('teacherToken');

        if (!teacherData || !teacherToken) {
            navigate('/teacher/login');
            return;
        }

        const parsedTeacher = JSON.parse(teacherData);
        setTeacherId(parsedTeacher.id);
        loadStudents(parsedTeacher.id);
    }, [navigate]);

    const loadStudents = async (tId) => {
        try {
            const response = await api.get(`/teacher/my-students/?teacher_id=${tId}`);
            setStudents(response.data);
        } catch (err) {
            console.error('Failed to load students:', err);
            alert('Failed to load students');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.studentId) {
            alert('Please select a student');
            return;
        }

        if (!formData.date || !formData.time) {
            alert('Please enter date and time');
            return;
        }

        setLoading(true);

        try {
            await api.post('/teacher/mark-attendance/', {
                teacher_id: teacherId,
                student_id: formData.studentId,
                date: formData.date,
                time: formData.time,
                notes: formData.notes
            });

            alert('Attendance marked successfully!');
            // Reset form
            setFormData({
                studentId: '',
                date: new Date().toISOString().split('T')[0],
                time: new Date().toTimeString().slice(0, 5),
                notes: ''
            });
        } catch (err) {
            console.error('Failed to mark attendance:', err);
            alert(err.response?.data?.error || 'Failed to mark attendance');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '30px', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ margin: '0 0 10px 0', fontSize: '28px', color: '#333' }}>Manual Attendance Marking</h1>
                <p style={{ margin: 0, color: '#666' }}>
                    Manually mark attendance for your students
                </p>
            </div>

            <div style={{
                backgroundColor: '#fff',
                padding: '30px',
                borderRadius: '12px',
                border: '1px solid #e0e0e0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
            }}>
                <form onSubmit={handleSubmit}>
                    {/* Student Selection */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            fontSize: '14px',
                            fontWeight: '500',
                            color: '#333'
                        }}>
                            Select Student <span style={{ color: '#f44336' }}>*</span>
                        </label>
                        <select
                            value={formData.studentId}
                            onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                            required
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '14px',
                                border: '1px solid #ddd',
                                borderRadius: '6px',
                                outline: 'none',
                                backgroundColor: '#fff'
                            }}
                        >
                            <option value="">-- Select a student --</option>
                            {students.map(student => (
                                <option key={student.id} value={student.id}>
                                    {student.name} ({student.reg_no})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Date Selection */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            fontSize: '14px',
                            fontWeight: '500',
                            color: '#333'
                        }}>
                            Date <span style={{ color: '#f44336' }}>*</span>
                        </label>
                        <input
                            type="date"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            required
                            max={new Date().toISOString().split('T')[0]}
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '14px',
                                border: '1px solid #ddd',
                                borderRadius: '6px',
                                outline: 'none'
                            }}
                        />
                    </div>

                    {/* Time Selection */}
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            fontSize: '14px',
                            fontWeight: '500',
                            color: '#333'
                        }}>
                            Time <span style={{ color: '#f44336' }}>*</span>
                        </label>
                        <input
                            type="time"
                            value={formData.time}
                            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                            required
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '14px',
                                border: '1px solid #ddd',
                                borderRadius: '6px',
                                outline: 'none'
                            }}
                        />
                    </div>

                    {/* Notes/Reason */}
                    <div style={{ marginBottom: '25px' }}>
                        <label style={{
                            display: 'block',
                            marginBottom: '8px',
                            fontSize: '14px',
                            fontWeight: '500',
                            color: '#333'
                        }}>
                            Notes (Optional)
                        </label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Add any additional notes or reason for manual attendance marking..."
                            rows={4}
                            style={{
                                width: '100%',
                                padding: '12px',
                                fontSize: '14px',
                                border: '1px solid #ddd',
                                borderRadius: '6px',
                                outline: 'none',
                                fontFamily: 'inherit',
                                resize: 'vertical'
                            }}
                        />
                    </div>

                    {/* Submit Button */}
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                flex: 1,
                                padding: '14px 24px',
                                backgroundColor: loading ? '#ccc' : '#4CAF50',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: loading ? 'not-allowed' : 'pointer',
                                fontSize: '16px',
                                fontWeight: '600',
                                transition: 'background-color 0.2s'
                            }}
                        >
                            {loading ? 'Marking Attendance...' : 'Mark Attendance'}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate('/teacher/attendance-report')}
                            style={{
                                padding: '14px 24px',
                                backgroundColor: '#2196F3',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '16px',
                                fontWeight: '600'
                            }}
                        >
                            View Report
                        </button>
                    </div>
                </form>

                {/* Info Box */}
                <div style={{
                    marginTop: '25px',
                    padding: '15px',
                    backgroundColor: '#E3F2FD',
                    borderLeft: '4px solid #2196F3',
                    borderRadius: '4px'
                }}>
                    <div style={{ fontWeight: '600', color: '#1976D2', marginBottom: '5px' }}>
                        Important Information
                    </div>
                    <ul style={{ margin: 0, paddingLeft: '20px', color: '#1976D2', fontSize: '13px', lineHeight: '1.6' }}>
                        <li>Manually marked attendance will be labeled as "MANUAL" in reports</li>
                        <li>You can only mark attendance for students assigned to you</li>
                        <li>Attendance cannot be marked if already exists for the selected date</li>
                        <li>Date cannot be in the future</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
