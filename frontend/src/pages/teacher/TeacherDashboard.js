// src/pages/teacher/TeacherDashboard.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function TeacherDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [teacher, setTeacher] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Check if teacher is logged in
        const teacherData = localStorage.getItem('teacherData');
        const teacherToken = localStorage.getItem('teacherToken');

        if (!teacherData || !teacherToken) {
            navigate('/teacher/login');
            return;
        }

        const parsedTeacher = JSON.parse(teacherData);
        setTeacher(parsedTeacher);
        loadDashboard(parsedTeacher.id);
    }, [navigate]);

    const loadDashboard = async (teacherId) => {
        try {
            const response = await api.get(`/teacher/dashboard/?teacher_id=${teacherId}`);
            setStats(response.data);
        } catch (err) {
            console.error('Failed to load dashboard:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('teacherToken');
        localStorage.removeItem('teacherData');
        navigate('/teacher/login');
    };

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
    }

    if (!stats) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Failed to load dashboard</div>;
    }

    return (
        <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '30px',
                flexWrap: 'wrap',
                gap: '15px'
            }}>
                <div>
                    <h1 style={{ margin: '0 0 5px 0', fontSize: '32px', color: '#333' }}>
                        Welcome, {stats.teacher_name}! 👋
                    </h1>
                    <p style={{ margin: 0, color: '#666', fontSize: '16px' }}>
                        {stats.department} • Teacher Dashboard
                    </p>
                </div>
                <button
                    onClick={handleLogout}
                    style={{
                        padding: '10px 24px',
                        backgroundColor: '#f44336',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500'
                    }}
                >
                    Logout
                </button>
            </div>

            {/* Stats Cards */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '20px',
                marginBottom: '30px'
            }}>
                {/* Total Students Card */}
                <div style={{
                    backgroundColor: '#fff',
                    padding: '25px',
                    borderRadius: '12px',
                    border: '1px solid #e0e0e0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                    <div style={{ fontSize: '40px', marginBottom: '10px' }}>👥</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#333', marginBottom: '5px' }}>
                        {stats.total_students}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Total Students</div>
                </div>

                {/* Today's Attendance Card */}
                <div style={{
                    backgroundColor: '#fff',
                    padding: '25px',
                    borderRadius: '12px',
                    border: '1px solid #e0e0e0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                    <div style={{ fontSize: '40px', marginBottom: '10px' }}>✅</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4CAF50', marginBottom: '5px' }}>
                        {stats.today_attendance}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Present Today</div>
                </div>

                {/* Pending Requests Card */}
                <div style={{
                    backgroundColor: '#fff',
                    padding: '25px',
                    borderRadius: '12px',
                    border: '1px solid #e0e0e0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}>
                    <div style={{ fontSize: '40px', marginBottom: '10px' }}>📋</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#FF9800', marginBottom: '5px' }}>
                        {stats.pending_requests}
                    </div>
                    <div style={{ color: '#666', fontSize: '14px' }}>Pending Requests</div>
                </div>
            </div>

            {/* Quick Actions */}
            <div style={{ marginBottom: '30px' }}>
                <h2 style={{ margin: '0 0 15px 0', fontSize: '20px', color: '#333' }}>Quick Actions</h2>
                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                    <button
                        onClick={() => navigate('/teacher/students')}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#2196F3',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <span style={{ fontSize: '18px' }}>👨‍🎓</span>
                        View My Students
                    </button>
                    <button
                        onClick={() => navigate('/teacher/attendance-history')}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#4CAF50',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <span style={{ fontSize: '18px' }}>📊</span>
                        Attendance Reports
                    </button>
                    <button
                        onClick={() => navigate('/manage-requests')}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#FF9800',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '600',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <span style={{ fontSize: '18px' }}>📝</span>
                        Manage Requests ({stats.pending_requests})
                    </button>
                </div>
            </div>

            {/* Recent Attendance */}
            <div>
                <h2 style={{ margin: '0 0 15px 0', fontSize: '20px', color: '#333' }}>Recent Attendance</h2>
                {stats.recent_attendance && stats.recent_attendance.length > 0 ? (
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
                                        Student
                                    </th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                                        Reg No
                                    </th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                                        Date & Time
                                    </th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                                        Entry Type
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.recent_attendance.map((record, index) => {
                                    const badge = {
                                        'ON_TIME': { bg: '#E8F5E9', color: '#2e7d32', text: 'On Time' },
                                        'LATE': { bg: '#FFF3E0', color: '#f57c00', text: 'Late' },
                                        'SPECIAL': { bg: '#E3F2FD', color: '#1976D2', text: 'Special' }
                                    }[record.entry_type] || { bg: '#f5f5f5', color: '#666', text: record.entry_type };

                                    return (
                                        <tr
                                            key={record.id}
                                            style={{
                                                backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa'
                                            }}
                                        >
                                            <td style={{ padding: '12px 15px', fontWeight: '500' }}>
                                                {record.student_name}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#666' }}>
                                                {record.student_reg_no}
                                            </td>
                                            <td style={{ padding: '12px 15px', color: '#666', fontSize: '13px' }}>
                                                {new Date(record.timestamp).toLocaleString('en-IN', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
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
                            No recent attendance records
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
