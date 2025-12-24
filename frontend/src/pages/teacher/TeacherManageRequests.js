// src/pages/teacher/TeacherManageRequests.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function TeacherManageRequests() {
    const [requests, setRequests] = useState([]);
    const [filteredRequests, setFilteredRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('ALL');
    const [teacherId, setTeacherId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const teacherData = localStorage.getItem('teacherData');
        const teacherToken = localStorage.getItem('teacherToken');

        if (!teacherData || !teacherToken) {
            navigate('/teacher/login');
            return;
        }

        const parsedTeacher = JSON.parse(teacherData);
        setTeacherId(parsedTeacher.id);
        loadRequests(parsedTeacher.id);
    }, [navigate]);

    const loadRequests = async (tId) => {
        setLoading(true);
        try {
            const response = await api.get(`/teacher/special-entries/?teacher_id=${tId}`);
            setRequests(response.data);
            filterRequests(response.data, activeTab);
        } catch (err) {
            console.error('Failed to load requests:', err);
            alert('Failed to load requests');
        } finally {
            setLoading(false);
        }
    };

    const filterRequests = (data, tab) => {
        if (tab === 'ALL') {
            setFilteredRequests(data);
        } else {
            setFilteredRequests(data.filter(req => req.status === tab));
        }
    };

    useEffect(() => {
        filterRequests(requests, activeTab);
    }, [activeTab, requests]);

    const handleApprove = async (entryId) => {
        if (!window.confirm('Are you sure you want to approve this request?')) {
            return;
        }

        try {
            await api.post(`/teacher/special-entry/${entryId}/approve/`, {
                teacher_id: teacherId
            });
            alert('Request approved successfully');
            loadRequests(teacherId);
        } catch (err) {
            console.error('Failed to approve request:', err);
            alert(err.response?.data?.error || 'Failed to approve request');
        }
    };

    const handleReject = async (entryId) => {
        if (!window.confirm('Are you sure you want to reject this request?')) {
            return;
        }

        try {
            await api.post(`/teacher/special-entry/${entryId}/reject/`, {
                teacher_id: teacherId
            });
            alert('Request rejected successfully');
            loadRequests(teacherId);
        } catch (err) {
            console.error('Failed to reject request:', err);
            alert(err.response?.data?.error || 'Failed to reject request');
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            'PENDING': { bg: '#FFF3E0', color: '#f57c00', text: 'Pending' },
            'APPROVED': { bg: '#E8F5E9', color: '#2e7d32', text: 'Approved' },
            'REJECTED': { bg: '#FFEBEE', color: '#c62828', text: 'Rejected' }
        };
        return badges[status] || { bg: '#f5f5f5', color: '#666', text: status };
    };

    const tabs = [
        { key: 'ALL', label: 'All' },
        { key: 'PENDING', label: 'Pending' },
        { key: 'APPROVED', label: 'Approved' },
        { key: 'REJECTED', label: 'Rejected' }
    ];

    const pendingCount = requests.filter(r => r.status === 'PENDING').length;

    return (
        <div style={{ padding: '30px', maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ margin: '0 0 10px 0', fontSize: '28px', color: '#333' }}>Manage Special Entry Requests</h1>
                <p style={{ margin: 0, color: '#666' }}>
                    Review and process special attendance entry requests from your students
                </p>
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '10px',
                marginBottom: '20px',
                borderBottom: '2px solid #e0e0e0'
            }}>
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: activeTab === tab.key ? '#2196F3' : 'transparent',
                            color: activeTab === tab.key ? 'white' : '#666',
                            border: 'none',
                            borderBottom: activeTab === tab.key ? '2px solid #2196F3' : '2px solid transparent',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: activeTab === tab.key ? '600' : '500',
                            borderRadius: '6px 6px 0 0',
                            marginBottom: '-2px'
                        }}
                    >
                        {tab.label}
                        {tab.key === 'PENDING' && pendingCount > 0 && (
                            <span style={{
                                marginLeft: '8px',
                                backgroundColor: activeTab === tab.key ? 'rgba(255,255,255,0.3)' : '#FF9800',
                                color: activeTab === tab.key ? 'white' : 'white',
                                padding: '2px 8px',
                                borderRadius: '10px',
                                fontSize: '12px',
                                fontWeight: 'bold'
                            }}>
                                {pendingCount}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Requests List */}
            {loading ? (
                <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>
            ) : filteredRequests.length > 0 ? (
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
                                    Attendance Date
                                </th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                                    Reason
                                </th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                                    Status
                                </th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>
                                    Submitted At
                                </th>
                                <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#333' }}>
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRequests.map((request, index) => {
                                const badge = getStatusBadge(request.status);
                                const submittedDate = new Date(request.created_at);
                                const attendanceDate = new Date(request.date);

                                return (
                                    <tr
                                        key={request.id}
                                        style={{
                                            backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa',
                                            borderBottom: '1px solid #f0f0f0'
                                        }}
                                    >
                                        <td style={{ padding: '12px 15px', fontWeight: '500', color: '#333' }}>
                                            {request.student_name}
                                        </td>
                                        <td style={{ padding: '12px 15px', color: '#666' }}>
                                            {attendanceDate.toLocaleDateString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </td>
                                        <td style={{ padding: '12px 15px', color: '#666', maxWidth: '300px' }}>
                                            {request.reason}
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
                                        <td style={{ padding: '12px 15px', color: '#666', fontSize: '13px' }}>
                                            {submittedDate.toLocaleDateString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </td>
                                        <td style={{ padding: '12px 15px', textAlign: 'center' }}>
                                            {request.status === 'PENDING' ? (
                                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                                    <button
                                                        onClick={() => handleApprove(request.id)}
                                                        style={{
                                                            padding: '6px 16px',
                                                            backgroundColor: '#4CAF50',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '13px',
                                                            fontWeight: '500'
                                                        }}
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(request.id)}
                                                        style={{
                                                            padding: '6px 16px',
                                                            backgroundColor: '#f44336',
                                                            color: 'white',
                                                            border: 'none',
                                                            borderRadius: '4px',
                                                            cursor: 'pointer',
                                                            fontSize: '13px',
                                                            fontWeight: '500'
                                                        }}
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            ) : (
                                                <span style={{ color: '#999', fontSize: '13px' }}>-</span>
                                            )}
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
                        No {activeTab.toLowerCase()} requests found
                    </p>
                </div>
            )}
        </div>
    );
}
