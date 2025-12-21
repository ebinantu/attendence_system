// src/pages/admin/TeacherDetails.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api';

export default function TeacherDetails() {
    const { id } = useParams();
    const [teacher, setTeacher] = useState(null);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        loadTeacherDetails();
    }, [id]);

    const loadTeacherDetails = async () => {
        try {
            const [teacherRes, studentsRes] = await Promise.all([
                api.get(`/teachers/${id}/`),
                api.get(`/teachers/${id}/students/`)
            ]);
            setTeacher(teacherRes.data);
            setStudents(studentsRes.data);
        } catch (err) {
            console.error('Failed to load teacher details:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
    }

    if (!teacher) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Teacher not found</div>;
    }

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                    <h2 style={{ margin: '0 0 10px 0', fontSize: '28px', color: '#333' }}>
                        {teacher.name}
                    </h2>
                    <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                        Teacher Profile
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={() => navigate(`/edit-teacher/${id}`)}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#4CAF50',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '500'
                        }}
                    >
                        Edit Teacher
                    </button>
                    <button
                        onClick={() => navigate('/teachers')}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#f5f5f5',
                            color: '#666',
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px'
                        }}
                    >
                        Back to List
                    </button>
                </div>
            </div>

            {/* Teacher Info Card */}
            <div style={{
                backgroundColor: '#fff',
                padding: '30px',
                borderRadius: '12px',
                border: '1px solid #e0e0e0',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                marginBottom: '30px'
            }}>
                <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', color: '#333' }}>
                    Teacher Information
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                    <div>
                        <div style={{ fontSize: '12px', color: '#999', marginBottom: '5px' }}>Username</div>
                        <div style={{ fontSize: '15px', fontWeight: '500', fontFamily: 'monospace' }}>
                            {teacher.username}
                        </div>
                    </div>
                    <div>
                        <div style={{ fontSize: '12px', color: '#999', marginBottom: '5px' }}>Email</div>
                        <div style={{ fontSize: '15px', fontWeight: '500' }}>{teacher.email}</div>
                    </div>
                    <div>
                        <div style={{ fontSize: '12px', color: '#999', marginBottom: '5px' }}>Department</div>
                        <div style={{ fontSize: '15px', fontWeight: '500' }}>
                            {teacher.department_name || <span style={{ color: '#999' }}>Not assigned</span>}
                        </div>
                    </div>
                    <div>
                        <div style={{ fontSize: '12px', color: '#999', marginBottom: '5px' }}>Phone</div>
                        <div style={{ fontSize: '15px', fontWeight: '500' }}>
                            {teacher.phone || <span style={{ color: '#999' }}>N/A</span>}
                        </div>
                    </div>
                    <div>
                        <div style={{ fontSize: '12px', color: '#999', marginBottom: '5px' }}>Status</div>
                        <div>
                            <span style={{
                                padding: '4px 12px',
                                borderRadius: '12px',
                                fontSize: '13px',
                                fontWeight: '600',
                                backgroundColor: teacher.is_active ? '#e8f5e9' : '#ffebee',
                                color: teacher.is_active ? '#2e7d32' : '#c62828'
                            }}>
                                {teacher.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                    <div>
                        <div style={{ fontSize: '12px', color: '#999', marginBottom: '5px' }}>Total Students</div>
                        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#2196F3' }}>
                            {students.length}
                        </div>
                    </div>
                </div>
            </div>

            {/* Students List */}
            <div>
                <h3 style={{ margin: '0 0 15px 0', fontSize: '20px', color: '#333' }}>
                    Assigned Students {students.length > 0 && `(${students.length})`}
                </h3>

                {students.length === 0 ? (
                    <div style={{
                        padding: '60px',
                        textAlign: 'center',
                        backgroundColor: '#fafafa',
                        borderRadius: '8px',
                        border: '1px solid #e0e0e0'
                    }}>
                        <p style={{ margin: 0, color: '#999', fontSize: '16px' }}>
                            No students assigned to this teacher yet
                        </p>
                        <p style={{ margin: '10px 0 0 0', color: '#666', fontSize: '14px' }}>
                            Students can be assigned when editing student profiles
                        </p>
                    </div>
                ) : (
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
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>#</th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Photo</th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Name</th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Reg No</th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Student ID</th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Department</th>
                                    <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map((student, index) => (
                                    <tr
                                        key={student.id}
                                        style={{ backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa' }}
                                    >
                                        <td style={{ padding: '12px 15px', color: '#999', fontSize: '13px' }}>
                                            {index + 1}
                                        </td>
                                        <td style={{ padding: '12px 15px' }}>
                                            {student.image ? (
                                                <img
                                                    src={`http://127.0.0.1:8000${student.image}`}
                                                    alt={student.name}
                                                    style={{
                                                        width: '40px',
                                                        height: '40px',
                                                        borderRadius: '50%',
                                                        objectFit: 'cover',
                                                        border: '2px solid #e0e0e0'
                                                    }}
                                                />
                                            ) : (
                                                <div style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    borderRadius: '50%',
                                                    backgroundColor: '#e3f2fd',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 'bold',
                                                    color: '#2196F3',
                                                    fontSize: '16px'
                                                }}>
                                                    {student.name.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </td>
                                        <td style={{ padding: '12px 15px', fontWeight: '500' }}>
                                            {student.name}
                                        </td>
                                        <td style={{ padding: '12px 15px', color: '#666', fontFamily: 'monospace' }}>
                                            {student.reg_no}
                                        </td>
                                        <td style={{ padding: '12px 15px', color: '#666', fontFamily: 'monospace' }}>
                                            {student.student_id || <span style={{ color: '#ccc' }}>N/A</span>}
                                        </td>
                                        <td style={{ padding: '12px 15px', color: '#666' }}>
                                            {student.department_name || <span style={{ color: '#ccc' }}>N/A</span>}
                                        </td>
                                        <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                                            <button
                                                onClick={() => navigate(`/student/${student.id}`)}
                                                style={{
                                                    padding: '6px 14px',
                                                    backgroundColor: '#2196F3',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    cursor: 'pointer',
                                                    fontSize: '12px'
                                                }}
                                            >
                                                View Profile
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
