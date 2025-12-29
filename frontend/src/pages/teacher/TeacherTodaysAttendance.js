// src/pages/teacher/TeacherTodaysAttendance.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function TeacherTodaysAttendance() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('present');
    const navigate = useNavigate();

    useEffect(() => {
        const teacherData = localStorage.getItem('teacherData');
        const teacherToken = localStorage.getItem('teacherToken');

        if (!teacherData || !teacherToken) {
            navigate('/teacher/login');
            return;
        }

        const parsedTeacher = JSON.parse(teacherData);
        loadTodaysAttendance(parsedTeacher.id);
    }, [navigate]);

    const loadTodaysAttendance = async (teacherId) => {
        try {
            const response = await api.get(`/teacher/todays-attendance/?teacher_id=${teacherId}`);
            setData(response.data);
        } catch (err) {
            setError('Failed to load today\'s attendance');
            console.error('Error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
    }

    if (error) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', color: '#f44336' }}>
                {error}
            </div>
        );
    }

    const formatTime = (isoString) => {
        return new Date(isoString).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const getEntryBadge = (entryType, isLate) => {
        const badges = {
            'ON_TIME': { bg: '#E8F5E9', color: '#2e7d32', text: 'On Time' },
            'LATE': { bg: '#FFF3E0', color: '#f57c00', text: 'Late' },
            'SPECIAL': { bg: '#E3F2FD', color: '#1976D2', text: 'Special' },
            'MANUAL': { bg: '#F3E5F5', color: '#7B1FA2', text: 'Manual' }
        };
        return badges[entryType] || { bg: '#f5f5f5', color: '#666', text: entryType };
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '30px' }}>
                <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', color: '#333' }}>
                    Today's Attendance
                </h2>
                <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                    {new Date(data?.date).toLocaleDateString('en-IN', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                    })}
                </p>
            </div>

            {/* Summary Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '20px',
                marginBottom: '30px'
            }}>
                <div style={{
                    backgroundColor: '#fff',
                    padding: '20px',
                    borderRadius: '10px',
                    border: '1px solid #e0e0e0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#333' }}>
                        {data?.total_students || 0}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Total Students</div>
                </div>

                <div style={{
                    backgroundColor: '#fff',
                    padding: '20px',
                    borderRadius: '10px',
                    border: '1px solid #e0e0e0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#4CAF50' }}>
                        {data?.present_count || 0}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Present</div>
                </div>

                <div style={{
                    backgroundColor: '#fff',
                    padding: '20px',
                    borderRadius: '10px',
                    border: '1px solid #e0e0e0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f44336' }}>
                        {data?.absent_count || 0}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Absent</div>
                </div>

                <div style={{
                    backgroundColor: '#fff',
                    padding: '20px',
                    borderRadius: '10px',
                    border: '1px solid #e0e0e0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#2196F3' }}>
                        {data?.total_students > 0
                            ? Math.round((data.present_count / data.total_students) * 100)
                            : 0}%
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Attendance Rate</div>
                </div>
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '10px',
                marginBottom: '20px'
            }}>
                <button
                    onClick={() => setActiveTab('present')}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: activeTab === 'present' ? '#4CAF50' : '#f5f5f5',
                        color: activeTab === 'present' ? '#fff' : '#333',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500'
                    }}
                >
                    Present ({data?.present_count || 0})
                </button>
                <button
                    onClick={() => setActiveTab('absent')}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: activeTab === 'absent' ? '#f44336' : '#f5f5f5',
                        color: activeTab === 'absent' ? '#fff' : '#333',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500'
                    }}
                >
                    Absent ({data?.absent_count || 0})
                </button>
            </div>

            {/* Present Students Table */}
            {activeTab === 'present' && (
                <div style={{
                    backgroundColor: '#fff',
                    borderRadius: '10px',
                    border: '1px solid #e0e0e0',
                    overflow: 'hidden'
                }}>
                    {data?.attendance_records?.length > 0 ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ backgroundColor: '#f8f9fa' }}>
                                <tr>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>
                                        Student Name
                                    </th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>
                                        Reg No
                                    </th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>
                                        Time
                                    </th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.attendance_records.map((record, index) => {
                                    const badge = getEntryBadge(record.entry_type, record.is_late);
                                    return (
                                        <tr
                                            key={record.id}
                                            style={{
                                                backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa',
                                                borderBottom: '1px solid #f0f0f0'
                                            }}
                                        >
                                            <td style={{ padding: '12px 15px', fontWeight: '500' }}>
                                                {record.student_name}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#666' }}>
                                                {record.student_reg_no}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#666' }}>
                                                {formatTime(record.timestamp)}
                                            </td>
                                            <td style={{ padding: '12px 15px' }}>
                                                <span style={{
                                                    padding: '4px 12px',
                                                    borderRadius: '12px',
                                                    fontSize: '12px',
                                                    fontWeight: '600',
                                                    backgroundColor: badge.bg,
                                                    color: badge.color
                                                }}>
                                                    {badge.text}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    ) : (
                        <div style={{
                            padding: '40px',
                            textAlign: 'center',
                            color: '#999'
                        }}>
                            No students have marked attendance yet today
                        </div>
                    )}
                </div>
            )}

            {/* Absent Students Table */}
            {activeTab === 'absent' && (
                <div style={{
                    backgroundColor: '#fff',
                    borderRadius: '10px',
                    border: '1px solid #e0e0e0',
                    overflow: 'hidden'
                }}>
                    {data?.absent_students?.length > 0 ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead style={{ backgroundColor: '#f8f9fa' }}>
                                <tr>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>
                                        Student Name
                                    </th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>
                                        Reg No
                                    </th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.absent_students.map((student, index) => (
                                    <tr
                                        key={student.id}
                                        style={{
                                            backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa',
                                            borderBottom: '1px solid #f0f0f0'
                                        }}
                                    >
                                        <td style={{ padding: '12px 15px', fontWeight: '500' }}>
                                            {student.name}
                                        </td>
                                        <td style={{ padding: '12px 15px', color: '#666' }}>
                                            {student.reg_no}
                                        </td>
                                        <td style={{ padding: '12px 15px' }}>
                                            <span style={{
                                                padding: '4px 12px',
                                                borderRadius: '12px',
                                                fontSize: '12px',
                                                fontWeight: '600',
                                                backgroundColor: '#FFEBEE',
                                                color: '#c62828'
                                            }}>
                                                Absent
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div style={{
                            padding: '40px',
                            textAlign: 'center',
                            color: '#4CAF50',
                            fontWeight: '500'
                        }}>
                            All students are present today!
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
