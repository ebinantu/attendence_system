// src/pages/admin/TeacherList.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';

export default function TeacherList() {
    const [teachers, setTeachers] = useState([]);
    const [filteredTeachers, setFilteredTeachers] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const navigate = useNavigate();

    useEffect(() => {
        loadTeachers();
    }, []);

    const loadTeachers = async () => {
        try {
            const response = await api.get('/teachers/');
            setTeachers(response.data);
            setFilteredTeachers(response.data);
        } catch (err) {
            console.error('Failed to load teachers:', err);
            setTeachers([]);
            setFilteredTeachers([]);
        } finally {
            setLoading(false);
        }
    };

    // Filter teachers when search query changes
    useEffect(() => {
        if (!searchQuery.trim()) {
            setFilteredTeachers(teachers);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = teachers.filter(teacher =>
                teacher.name.toLowerCase().includes(query) ||
                teacher.username.toLowerCase().includes(query) ||
                teacher.email.toLowerCase().includes(query) ||
                (teacher.department_name && teacher.department_name.toLowerCase().includes(query))
            );
            setFilteredTeachers(filtered);
        }
    }, [searchQuery, teachers]);

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });

        const sorted = [...filteredTeachers].sort((a, b) => {
            let aVal = a[key];
            let bVal = b[key];

            if (!aVal) return 1;
            if (!bVal) return -1;

            if (typeof aVal === 'string') aVal = aVal.toLowerCase();
            if (typeof bVal === 'string') bVal = bVal.toLowerCase();

            if (aVal < bVal) return direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return direction === 'asc' ? 1 : -1;
            return 0;
        });

        setFilteredTeachers(sorted);
    };

    const handleDownloadCSV = () => {
        const headers = ['Index', 'Name', 'Username', 'Email', 'Department', 'Phone', 'Students', 'Status', 'Created Date'];
        const csvRows = [headers.join(',')];

        filteredTeachers.forEach((teacher, index) => {
            const row = [
                index + 1,
                `"${teacher.name}"`,
                teacher.username,
                teacher.email,
                teacher.department_name || 'N/A',
                teacher.phone || 'N/A',
                teacher.students_count || 0,
                teacher.is_active ? 'Active' : 'Inactive',
                new Date(teacher.created_at).toLocaleDateString('en-IN')
            ];
            csvRows.push(row.join(','));
        });

        const csvContent = csvRows.join('\n');
        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `teachers_list_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this teacher? This action cannot be undone.')) return;

        try {
            await api.delete(`/teachers/${id}/delete/`);
            loadTeachers();
        } catch (err) {
            alert('Failed to delete teacher');
            console.error(err);
        }
    };

    const SortIndicator = ({ columnKey }) => {
        if (sortConfig.key !== columnKey) {
            return <span style={{ marginLeft: '5px', color: '#ccc' }}>⇅</span>;
        }
        return <span style={{ marginLeft: '5px' }}>
            {sortConfig.direction === 'asc' ? '↑' : '↓'}
        </span>;
    };

    if (loading) {
        return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
    }

    return (
        <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '28px', color: '#333' }}>Teachers</h2>
                    <p style={{ margin: '5px 0 0 0', color: '#666', fontSize: '14px' }}>
                        {searchQuery ? `Found ${filteredTeachers.length} of ${teachers.length} teachers` : `Total: ${teachers.length} teachers`}
                    </p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={handleDownloadCSV}
                        disabled={filteredTeachers.length === 0}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: filteredTeachers.length === 0 ? '#ccc' : '#2196F3',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: filteredTeachers.length === 0 ? 'not-allowed' : 'pointer',
                            fontWeight: '600',
                            fontSize: '14px'
                        }}
                    >
                        ⬇ Download CSV
                    </button>
                    <button
                        onClick={() => navigate('/add-teacher')}
                        style={{
                            padding: '12px 24px',
                            backgroundColor: '#4CAF50',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: '600',
                            fontSize: '14px'
                        }}
                    >
                        + Add Teacher
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                    type="text"
                    placeholder="🔍 Search by name, username, email, or department..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                        flex: 1,
                        maxWidth: '500px',
                        padding: '12px 16px',
                        fontSize: '14px',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        outline: 'none'
                    }}
                />
                {searchQuery && (
                    <button
                        onClick={() => setSearchQuery('')}
                        style={{
                            padding: '12px 20px',
                            backgroundColor: '#f5f5f5',
                            color: '#666',
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            cursor: 'pointer'
                        }}
                    >
                        Clear
                    </button>
                )}
            </div>

            {/* Table */}
            {filteredTeachers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px', backgroundColor: '#fafafa', borderRadius: '8px' }}>
                    <p style={{ fontSize: '18px', color: '#999' }}>
                        {searchQuery ? `No teachers found matching "${searchQuery}"` : 'No teachers registered yet'}
                    </p>
                    {!searchQuery && (
                        <button
                            onClick={() => navigate('/add-teacher')}
                            style={{
                                marginTop: '20px',
                                padding: '12px 24px',
                                backgroundColor: '#4CAF50',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer'
                            }}
                        >
                            Add First Teacher
                        </button>
                    )}
                </div>
            ) : (
                <div style={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e0e0e0', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '1000px' }}>
                            <thead style={{ backgroundColor: '#f8f9fa' }}>
                                <tr>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333', width: '50px' }}>#</th>
                                    <th onClick={() => handleSort('name')} style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333', cursor: 'pointer' }}>
                                        Name <SortIndicator columnKey="name" />
                                    </th>
                                    <th onClick={() => handleSort('username')} style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333', cursor: 'pointer' }}>
                                        Username <SortIndicator columnKey="username" />
                                    </th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Email</th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Department</th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Students</th>
                                    <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600', color: '#333' }}>Status</th>
                                    <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600', color: '#333' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTeachers.map((teacher, index) => (
                                    <tr
                                        key={teacher.id}
                                        style={{ backgroundColor: index % 2 === 0 ? '#fff' : '#fafafa' }}
                                    >
                                        <td style={{ padding: '14px 15px', color: '#999', fontSize: '13px' }}>{index + 1}</td>
                                        <td style={{ padding: '14px 15px', fontWeight: '500' }}>{teacher.name}</td>
                                        <td style={{ padding: '14px 15px', fontFamily: 'monospace', color: '#666' }}>{teacher.username}</td>
                                        <td style={{ padding: '14px 15px', color: '#666', fontSize: '13px' }}>{teacher.email}</td>
                                        <td style={{ padding: '14px 15px', color: '#666' }}>{teacher.department_name || 'N/A'}</td>
                                        <td style={{ padding: '14px 15px' }}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '12px',
                                                backgroundColor: '#e8f5e9',
                                                color: '#2e7d32',
                                                fontSize: '12px',
                                                fontWeight: '600'
                                            }}>
                                                {teacher.students_count || 0}
                                            </span>
                                        </td>
                                        <td style={{ padding: '14px 15px' }}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '12px',
                                                backgroundColor: teacher.is_active ? '#e8f5e9' : '#ffebee',
                                                color: teacher.is_active ? '#2e7d32' : '#c62828',
                                                fontSize: '12px',
                                                fontWeight: '600'
                                            }}>
                                                {teacher.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '14px 15px' }}>
                                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                                                <button
                                                    onClick={() => navigate(`/teacher/${teacher.id}`)}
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
                                                    View
                                                </button>
                                                <button
                                                    onClick={() => navigate(`/edit-teacher/${teacher.id}`)}
                                                    style={{
                                                        padding: '6px 14px',
                                                        backgroundColor: '#4CAF50',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '12px'
                                                    }}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(teacher.id)}
                                                    style={{
                                                        padding: '6px 14px',
                                                        backgroundColor: '#f44336',
                                                        color: 'white',
                                                        border: 'none',
                                                        borderRadius: '4px',
                                                        cursor: 'pointer',
                                                        fontSize: '12px'
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
