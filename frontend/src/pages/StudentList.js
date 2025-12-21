// src/pages/StudentList.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function StudentList() {
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const nav = useNavigate();

    const loadStudents = async () => {
        try {
            const res = await api.get("/students/");
            setStudents(res.data);
            setFilteredStudents(res.data);
        } catch (err) {
            console.error(err);
            setStudents([]);
            setFilteredStudents([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadStudents(); }, []);

    // Filter students when search query changes
    useEffect(() => {
        if (!searchQuery.trim()) {
            setFilteredStudents(students);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = students.filter(student =>
                student.name.toLowerCase().includes(query) ||
                student.reg_no.toLowerCase().includes(query) ||
                (student.student_id && student.student_id.toLowerCase().includes(query))
            );
            setFilteredStudents(filtered);
        }
    }, [searchQuery, students]);

    // Sorting function
    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });

        const sorted = [...filteredStudents].sort((a, b) => {
            let aVal = a[key];
            let bVal = b[key];

            // Handle null/undefined values
            if (!aVal) return 1;
            if (!bVal) return -1;

            // Convert to lowercase for string comparison
            if (typeof aVal === 'string') aVal = aVal.toLowerCase();
            if (typeof bVal === 'string') bVal = bVal.toLowerCase();

            if (aVal < bVal) return direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return direction === 'asc' ? 1 : -1;
            return 0;
        });

        setFilteredStudents(sorted);
    };

    // CSV Download function
    const handleDownloadCSV = () => {
        // Create CSV content
        const headers = ['Index', 'Name', 'Registration No', 'Student ID', 'Department', 'Photos Count', 'Created Date', 'Status'];
        const csvRows = [headers.join(',')];

        filteredStudents.forEach((student, index) => {
            const row = [
                index + 1,
                `"${student.name}"`,
                student.reg_no,
                student.student_id || 'N/A',
                student.department_name || 'Not Assigned',
                student.photos?.length || 0,
                student.created_at ? new Date(student.created_at).toLocaleDateString('en-IN') : 'N/A',
                'Active'
            ];
            csvRows.push(row.join(','));
        });

        // Create blob and download
        const csvContent = csvRows.join('\n');
        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `students_list_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this student?")) return;
        try {
            await api.delete(`/students/${id}/delete/`);
            loadStudents();
        } catch (err) {
            alert("Delete failed");
        }
    };

    // Sort indicator component
    const SortIndicator = ({ columnKey }) => {
        if (sortConfig.key !== columnKey) {
            return <span style={{ marginLeft: '5px', color: '#ccc' }}>⇅</span>;
        }
        return <span style={{ marginLeft: '5px' }}>
            {sortConfig.direction === 'asc' ? '↑' : '↓'}
        </span>;
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1400px", margin: "0 auto" }}>
            {/* Header Section */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px", flexWrap: "wrap", gap: "15px" }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: "28px", color: "#333" }}>All Students</h2>
                    <p style={{ margin: "5px 0 0 0", color: "#666", fontSize: "14px" }}>
                        {searchQuery ? `Found ${filteredStudents.length} of ${students.length} students` : `Total: ${students.length} students`}
                    </p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button
                        onClick={handleDownloadCSV}
                        disabled={filteredStudents.length === 0}
                        style={{
                            padding: "12px 24px",
                            backgroundColor: filteredStudents.length === 0 ? "#ccc" : "#2196F3",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: filteredStudents.length === 0 ? "not-allowed" : "pointer",
                            fontWeight: "600",
                            fontSize: "14px",
                            display: "flex",
                            alignItems: "center",
                            gap: "8px"
                        }}
                    >
                        <span style={{ fontSize: "18px" }}>⬇</span>
                        Download CSV
                    </button>
                    <button
                        onClick={() => nav("/add-student")}
                        style={{
                            padding: "12px 24px",
                            backgroundColor: "#4CAF50",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: "600",
                            fontSize: "14px",
                            display: "flex",
                            alignItems: "center",
                            gap: "8px"
                        }}
                    >
                        <span style={{ fontSize: "18px" }}>+</span>
                        Add Student
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div style={{ marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ position: "relative", flex: 1, maxWidth: "500px" }}>
                    <input
                        type="text"
                        placeholder="🔍 Search by name, registration number, or student ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                            width: "100%",
                            padding: "12px 16px",
                            fontSize: "14px",
                            border: "2px solid #e0e0e0",
                            borderRadius: "8px",
                            outline: "none",
                            transition: "border-color 0.3s ease"
                        }}
                        onFocus={(e) => e.target.style.borderColor = "#2196F3"}
                        onBlur={(e) => e.target.style.borderColor = "#e0e0e0"}
                    />
                </div>
                {searchQuery && (
                    <button
                        onClick={() => setSearchQuery("")}
                        style={{
                            padding: "12px 20px",
                            backgroundColor: "#f5f5f5",
                            color: "#666",
                            border: "1px solid #ddd",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: "500",
                            fontSize: "14px"
                        }}
                    >
                        Clear
                    </button>
                )}
            </div>

            {/* Empty States */}
            {filteredStudents.length === 0 && searchQuery ? (
                <div style={{
                    textAlign: "center",
                    padding: "60px",
                    backgroundColor: "#fafafa",
                    borderRadius: "8px",
                    border: "1px solid #e0e0e0"
                }}>
                    <p style={{ fontSize: "18px", color: "#999", margin: 0 }}>No students found matching "{searchQuery}"</p>
                    <button onClick={() => setSearchQuery("")} style={{
                        marginTop: "20px",
                        padding: "12px 24px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "500"
                    }}>
                        Clear Search
                    </button>
                </div>
            ) : filteredStudents.length === 0 ? (
                <div style={{
                    textAlign: "center",
                    padding: "60px",
                    backgroundColor: "#fafafa",
                    borderRadius: "8px",
                    border: "1px solid #e0e0e0"
                }}>
                    <p style={{ fontSize: "18px", color: "#999", margin: 0 }}>No students registered yet</p>
                    <button onClick={() => nav("/add-student")} style={{
                        marginTop: "20px",
                        padding: "12px 24px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "500"
                    }}>
                        Add First Student
                    </button>
                </div>
            ) : (
                /* Table */
                <div style={{
                    backgroundColor: "#fff",
                    borderRadius: "8px",
                    border: "1px solid #e0e0e0",
                    overflow: "hidden",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
                }}>
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "900px" }}>
                            <thead style={{ backgroundColor: "#f8f9fa" }}>
                                <tr>
                                    <th style={{
                                        padding: "15px",
                                        textAlign: "left",
                                        borderBottom: "2px solid #ddd",
                                        fontWeight: "600",
                                        color: "#333",
                                        width: "50px"
                                    }}>
                                        #
                                    </th>
                                    <th style={{
                                        padding: "15px",
                                        textAlign: "left",
                                        borderBottom: "2px solid #ddd",
                                        fontWeight: "600",
                                        color: "#333",
                                        width: "70px"
                                    }}>
                                        Photo
                                    </th>
                                    <th
                                        onClick={() => handleSort('name')}
                                        style={{
                                            padding: "15px",
                                            textAlign: "left",
                                            borderBottom: "2px solid #ddd",
                                            fontWeight: "600",
                                            color: "#333",
                                            cursor: "pointer",
                                            userSelect: "none"
                                        }}
                                    >
                                        Name <SortIndicator columnKey="name" />
                                    </th>
                                    <th
                                        onClick={() => handleSort('reg_no')}
                                        style={{
                                            padding: "15px",
                                            textAlign: "left",
                                            borderBottom: "2px solid #ddd",
                                            fontWeight: "600",
                                            color: "#333",
                                            cursor: "pointer",
                                            userSelect: "none"
                                        }}
                                    >
                                        Reg No <SortIndicator columnKey="reg_no" />
                                    </th>
                                    <th style={{
                                        padding: "15px",
                                        textAlign: "left",
                                        borderBottom: "2px solid #ddd",
                                        fontWeight: "600",
                                        color: "#333"
                                    }}>
                                        Student ID
                                    </th>
                                    <th style={{
                                        padding: "15px",
                                        textAlign: "left",
                                        borderBottom: "2px solid #ddd",
                                        fontWeight: "600",
                                        color: "#333"
                                    }}>
                                        Photos
                                    </th>
                                    <th style={{
                                        padding: "15px",
                                        textAlign: "left",
                                        borderBottom: "2px solid #ddd",
                                        fontWeight: "600",
                                        color: "#333"
                                    }}>
                                        Department
                                    </th>
                                    <th
                                        onClick={() => handleSort('created_at')}
                                        style={{
                                            padding: "15px",
                                            textAlign: "left",
                                            borderBottom: "2px solid #ddd",
                                            fontWeight: "600",
                                            color: "#333",
                                            cursor: "pointer",
                                            userSelect: "none"
                                        }}
                                    >
                                        Created <SortIndicator columnKey="created_at" />
                                    </th>
                                    <th style={{
                                        padding: "15px",
                                        textAlign: "center",
                                        borderBottom: "2px solid #ddd",
                                        fontWeight: "600",
                                        color: "#333"
                                    }}>
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map((s, index) => (
                                    <tr
                                        key={s.id}
                                        style={{
                                            backgroundColor: index % 2 === 0 ? "#fff" : "#fafafa",
                                            transition: "background-color 0.2s ease"
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#f0f7ff"}
                                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = index % 2 === 0 ? "#fff" : "#fafafa"}
                                    >
                                        {/* Index */}
                                        <td style={{
                                            padding: "14px 15px",
                                            color: "#999",
                                            fontSize: "13px",
                                            fontWeight: "500"
                                        }}>
                                            {index + 1}
                                        </td>

                                        {/* Photo */}
                                        <td style={{ padding: "12px 15px" }}>
                                            {s.image ? (
                                                <img
                                                    src={`http://127.0.0.1:8000${s.image}`}
                                                    alt={s.name}
                                                    style={{
                                                        width: "50px",
                                                        height: "50px",
                                                        borderRadius: "50%",
                                                        objectFit: "cover",
                                                        border: "2px solid #e0e0e0"
                                                    }}
                                                />
                                            ) : (
                                                <div style={{
                                                    width: "50px",
                                                    height: "50px",
                                                    borderRadius: "50%",
                                                    backgroundColor: "#e3f2fd",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    fontWeight: "bold",
                                                    color: "#2196F3",
                                                    fontSize: "18px"
                                                }}>
                                                    {s.name.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                        </td>

                                        {/* Name */}
                                        <td style={{
                                            padding: "14px 15px",
                                            fontWeight: "500",
                                            color: "#333"
                                        }}>
                                            {s.name}
                                        </td>

                                        {/* Reg No */}
                                        <td style={{
                                            padding: "14px 15px",
                                            color: "#666",
                                            fontFamily: "monospace"
                                        }}>
                                            {s.reg_no}
                                        </td>

                                        {/* Student ID */}
                                        <td style={{
                                            padding: "14px 15px",
                                            color: "#666",
                                            fontFamily: "monospace"
                                        }}>
                                            {s.student_id || <span style={{ color: "#ccc" }}>N/A</span>}
                                        </td>

                                        {/* Photos Count */}
                                        <td style={{ padding: "14px 15px", color: "#666" }}>
                                            <span style={{
                                                padding: "4px 10px",
                                                borderRadius: "12px",
                                                backgroundColor: "#e8f5e9",
                                                color: "#2e7d32",
                                                fontSize: "12px",
                                                fontWeight: "600"
                                            }}>
                                                {s.photos?.length || 0} image{s.photos?.length !== 1 ? 's' : ''}
                                            </span>
                                        </td>

                                        {/* Department */}
                                        <td style={{ padding: "14px 15px", color: "#666" }}>
                                            {s.department_name || <span style={{ color: "#ccc" }}>Not Assigned</span>}
                                        </td>

                                        {/* Created Date */}
                                        <td style={{ padding: "14px 15px", color: "#666", fontSize: "13px" }}>
                                            {s.created_at ? new Date(s.created_at).toLocaleDateString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric'
                                            }) : <span style={{ color: "#ccc" }}>N/A</span>}
                                        </td>

                                        {/* Actions */}
                                        <td style={{ padding: "14px 15px" }}>
                                            <div style={{ display: "flex", gap: "6px", justifyContent: "center" }}>
                                                <button
                                                    onClick={() => nav(`/student/${s.id}`)}
                                                    style={{
                                                        padding: "6px 14px",
                                                        backgroundColor: "#2196F3",
                                                        color: "white",
                                                        border: "none",
                                                        borderRadius: "4px",
                                                        cursor: "pointer",
                                                        fontSize: "12px",
                                                        fontWeight: "500",
                                                        transition: "all 0.2s ease"
                                                    }}
                                                    onMouseOver={(e) => e.target.style.backgroundColor = "#1976D2"}
                                                    onMouseOut={(e) => e.target.style.backgroundColor = "#2196F3"}
                                                >
                                                    View
                                                </button>
                                                <button
                                                    onClick={() => nav(`/edit-student/${s.id}`)}
                                                    style={{
                                                        padding: "6px 14px",
                                                        backgroundColor: "#4CAF50",
                                                        color: "white",
                                                        border: "none",
                                                        borderRadius: "4px",
                                                        cursor: "pointer",
                                                        fontSize: "12px",
                                                        fontWeight: "500",
                                                        transition: "all 0.2s ease"
                                                    }}
                                                    onMouseOver={(e) => e.target.style.backgroundColor = "#388E3C"}
                                                    onMouseOut={(e) => e.target.style.backgroundColor = "#4CAF50"}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(s.id)}
                                                    style={{
                                                        padding: "6px 14px",
                                                        backgroundColor: "#f44336",
                                                        color: "white",
                                                        border: "none",
                                                        borderRadius: "4px",
                                                        cursor: "pointer",
                                                        fontSize: "12px",
                                                        fontWeight: "500",
                                                        transition: "all 0.2s ease"
                                                    }}
                                                    onMouseOver={(e) => e.target.style.backgroundColor = "#d32f2f"}
                                                    onMouseOut={(e) => e.target.style.backgroundColor = "#f44336"}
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
