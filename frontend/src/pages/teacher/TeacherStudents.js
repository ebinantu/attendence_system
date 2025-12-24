// src/pages/teacher/TeacherStudents.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function TeacherStudents() {
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const teacherData = localStorage.getItem('teacherData');
        const teacherToken = localStorage.getItem('teacherToken');

        if (!teacherData || !teacherToken) {
            navigate('/teacher/login');
            return;
        }

        const parsedTeacher = JSON.parse(teacherData);
        loadStudents(parsedTeacher.id);
    }, [navigate]);

    const loadStudents = async (teacherId) => {
        try {
            const response = await api.get(`/teacher/my-students/?teacher_id=${teacherId}`);
            setStudents(response.data);
            setFilteredStudents(response.data);
        } catch (err) {
            console.error('Failed to load students:', err);
            alert('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredStudents(students);
        } else {
            const filtered = students.filter(student =>
                student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.reg_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (student.email && student.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (student.phone && student.phone.includes(searchTerm))
            );
            setFilteredStudents(filtered);
        }
    }, [searchTerm, students]);

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
    }

    return (
        <div style={{ padding: '30px', maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ margin: '0 0 10px 0', fontSize: '28px', color: '#333' }}>My Students</h1>
                <p style={{ margin: 0, color: '#666' }}>
                    Total Students: {students.length}
                </p>
            </div>

            {/* Search Bar */}
            <div style={{ marginBottom: '20px' }}>
                <input
                    type="text"
                    placeholder="Search by name, reg no, email, or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        width: '100%',
                        maxWidth: '500px',
                        padding: '12px 16px',
                        fontSize: '14px',
                        border: '1px solid #ddd',
                        borderRadius: '6px',
                        outline: 'none'
                    }}
                />
            </div>

            {/* Students Table */}
            {filteredStudents.length > 0 ? (
                <div style={{
                    backgroundColor: '#fff',
                    borderRadius: '12px',
                    border: '1px solid #e0e0e0',
                    overflow: 'hidden',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f8f9fa' }}>
                            <tr>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                                    Name
                                </th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                                    Reg No
                                </th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                                    Department
                                </th>
                                <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#333' }}>
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map((student, index) => (
                                <tr
                                    key={student.id}
                                    style={{
                                        backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa',
                                        borderBottom: '1px solid #f0f0f0'
                                    }}
                                >
                                    <td style={{ padding: '12px 15px', fontWeight: '500', color: '#333' }}>
                                        {student.name}
                                    </td>
                                    <td style={{ padding: '12px 15px', color: '#666' }}>
                                        {student.reg_no}
                                    </td>
                                    <td style={{ padding: '12px 15px', color: '#666' }}>
                                        {student.department_name || 'N/A'}
                                    </td>
                                    <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                                        <button
                                            onClick={() => navigate(`/teacher/student/${student.id}`)}
                                            style={{
                                                padding: '6px 16px',
                                                backgroundColor: '#2196F3',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                fontSize: '13px',
                                                fontWeight: '500'
                                            }}
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div style={{
                    padding: '40px',
                    textAlign: 'center',
                    backgroundColor: '#fafafa',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0'
                }}>
                    <p style={{ margin: 0, color: '#999', fontSize: '16px' }}>
                        {searchTerm ? 'No students found matching your search' : 'No students assigned'}
                    </p>
                </div>
            )}
        </div>
    );
}
