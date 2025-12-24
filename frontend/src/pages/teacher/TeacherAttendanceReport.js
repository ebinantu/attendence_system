// src/pages/teacher/TeacherAttendanceReport.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function TeacherAttendanceReport() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState('');
    const [year, setYear] = useState('');
    const navigate = useNavigate();
    const [teacherId, setTeacherId] = useState(null);

    useEffect(() => {
        const teacherData = localStorage.getItem('teacherData');
        const teacherToken = localStorage.getItem('teacherToken');

        if (!teacherData || !teacherToken) {
            navigate('/teacher/login');
            return;
        }

        const parsedTeacher = JSON.parse(teacherData);
        setTeacherId(parsedTeacher.id);
        loadAttendance(parsedTeacher.id, '', '');
    }, [navigate]);

    const loadAttendance = async (tId, m, y) => {
        setLoading(true);
        try {
            let url = `/teacher/attendance-history/?teacher_id=${tId}`;
            if (y) url += `&year=${y}`;
            if (m) url += `&month=${m}`;

            const response = await api.get(url);
            setRecords(response.data);
        } catch (err) {
            console.error('Failed to load attendance:', err);
            alert('Failed to load attendance records');
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = () => {
        if (teacherId) {
            loadAttendance(teacherId, month, year);
        }
    };

    const handleDownloadCSV = () => {
        if (records.length === 0) {
            alert('No records to download');
            return;
        }

        const headers = ['Student Name', 'Reg No', 'Date', 'Time', 'Entry Type'];
        const csvContent = [
            headers.join(','),
            ...records.map(record => {
                const date = new Date(record.timestamp);
                return [
                    `"${record.student_name}"`,
                    record.student_reg_no,
                    date.toLocaleDateString('en-IN'),
                    date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
                    record.entry_type
                ].join(',');
            })
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `attendance_report_${year || 'all'}_${month || 'all'}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
    };

    const getEntryTypeBadge = (entryType) => {
        const badges = {
            'ON_TIME': { bg: '#E8F5E9', color: '#2e7d32', text: 'On Time' },
            'LATE': { bg: '#FFF3E0', color: '#f57c00', text: 'Late' },
            'SPECIAL': { bg: '#E3F2FD', color: '#1976D2', text: 'Special' },
            'MANUAL': { bg: '#F3E5F5', color: '#7B1FA2', text: 'Manual' }
        };
        return badges[entryType] || { bg: '#f5f5f5', color: '#666', text: entryType };
    };

    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
    const months = [
        { value: '1', label: 'January' },
        { value: '2', label: 'February' },
        { value: '3', label: 'March' },
        { value: '4', label: 'April' },
        { value: '5', label: 'May' },
        { value: '6', label: 'June' },
        { value: '7', label: 'July' },
        { value: '8', label: 'August' },
        { value: '9', label: 'September' },
        { value: '10', label: 'October' },
        { value: '11', label: 'November' },
        { value: '12', label: 'December' }
    ];

    // Calculate statistics
    const totalRecords = records.length;
    const onTimeCount = records.filter(r => r.entry_type === 'ON_TIME').length;
    const lateCount = records.filter(r => r.entry_type === 'LATE').length;
    const specialCount = records.filter(r => r.entry_type === 'SPECIAL').length;
    const manualCount = records.filter(r => r.entry_type === 'MANUAL').length;

    return (
        <div style={{ padding: '30px', maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ margin: '0 0 10px 0', fontSize: '28px', color: '#333' }}>Attendance Report</h1>
                <p style={{ margin: 0, color: '#666' }}>
                    View and export attendance records for your students
                </p>
            </div>

            {/* Filters */}
            <div style={{
                backgroundColor: '#fff',
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid #e0e0e0',
                marginBottom: '20px',
                display: 'flex',
                gap: '15px',
                alignItems: 'end',
                flexWrap: 'wrap'
            }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#333' }}>
                        Month
                    </label>
                    <select
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                        style={{
                            padding: '10px 12px',
                            fontSize: '14px',
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            outline: 'none',
                            minWidth: '150px'
                        }}
                    >
                        <option value="">All Months</option>
                        {months.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: '#333' }}>
                        Year
                    </label>
                    <select
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        style={{
                            padding: '10px 12px',
                            fontSize: '14px',
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            outline: 'none',
                            minWidth: '120px'
                        }}
                    >
                        <option value="">All Years</option>
                        {years.map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={handleFilter}
                    style={{
                        padding: '10px 24px',
                        backgroundColor: '#2196F3',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500'
                    }}
                >
                    Apply Filter
                </button>

                <button
                    onClick={handleDownloadCSV}
                    style={{
                        padding: '10px 24px',
                        backgroundColor: '#4CAF50',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500'
                    }}
                >
                    Download CSV
                </button>
            </div>

            {/* Statistics */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '15px',
                marginBottom: '20px'
            }}>
                <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '8px', border: '1px solid #e0e0e0' }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#333' }}>{totalRecords}</div>
                    <div style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>Total Records</div>
                </div>
                <div style={{ backgroundColor: '#E8F5E9', padding: '20px', borderRadius: '8px', border: '1px solid #C8E6C9' }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#2e7d32' }}>{onTimeCount}</div>
                    <div style={{ color: '#2e7d32', fontSize: '14px', marginTop: '4px' }}>On Time</div>
                </div>
                <div style={{ backgroundColor: '#FFF3E0', padding: '20px', borderRadius: '8px', border: '1px solid #FFE0B2' }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f57c00' }}>{lateCount}</div>
                    <div style={{ color: '#f57c00', fontSize: '14px', marginTop: '4px' }}>Late</div>
                </div>
                <div style={{ backgroundColor: '#E3F2FD', padding: '20px', borderRadius: '8px', border: '1px solid #BBDEFB' }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1976D2' }}>{specialCount}</div>
                    <div style={{ color: '#1976D2', fontSize: '14px', marginTop: '4px' }}>Special</div>
                </div>
                <div style={{ backgroundColor: '#F3E5F5', padding: '20px', borderRadius: '8px', border: '1px solid #E1BEE7' }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#7B1FA2' }}>{manualCount}</div>
                    <div style={{ color: '#7B1FA2', fontSize: '14px', marginTop: '4px' }}>Manual</div>
                </div>
            </div>

            {/* Records Table */}
            {loading ? (
                <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>
            ) : records.length > 0 ? (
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
                            {records.map((record, index) => {
                                const badge = getEntryTypeBadge(record.entry_type);
                                const date = new Date(record.timestamp);

                                return (
                                    <tr
                                        key={record.id}
                                        style={{
                                            backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa',
                                            borderBottom: '1px solid #f0f0f0'
                                        }}
                                    >
                                        <td style={{ padding: '12px 15px', fontWeight: '500', color: '#333' }}>
                                            {record.student_name}
                                        </td>
                                        <td style={{ padding: '12px 15px', color: '#666' }}>
                                            {record.student_reg_no}
                                        </td>
                                        <td style={{ padding: '12px 15px', color: '#666', fontSize: '13px' }}>
                                            {date.toLocaleString('en-IN', {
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
                        No attendance records found
                    </p>
                </div>
            )}
        </div>
    );
}
