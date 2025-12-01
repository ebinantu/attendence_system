// src/pages/StudentList.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function StudentList() {
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [loading, setLoading] = useState(true);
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
                student.reg_no.toLowerCase().includes(query)
            );
            setFilteredStudents(filtered);
        }
    }, [searchQuery, students]);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this student?")) return;
        try {
            await api.delete(`/students/${id}/delete/`);
            loadStudents();
        } catch (err) {
            alert("Delete failed");
        }
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
                <div>
                    <h2 style={{ margin: 0 }}>All Students</h2>
                    <p style={{ margin: "5px 0 0 0", color: "#666" }}>
                        {searchQuery ? `Found ${filteredStudents.length} of ${students.length} students` : `Total: ${students.length} students`}
                    </p>
                </div>
                <button
                    onClick={() => nav("/add-student")}
                    style={{
                        padding: "12px 24px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "500"
                    }}
                >
                    Add Student
                </button>
            </div>

            {/* Search Bar */}
            <div style={{ marginBottom: "20px" }}>
                <input
                    type="text"
                    placeholder="Search by name or registration number..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                        width: "100%",
                        maxWidth: "500px",
                        padding: "12px 16px",
                        fontSize: "14px",
                        border: "1px solid #ccc",
                        borderRadius: "6px",
                        outline: "none"
                    }}
                />
                {searchQuery && (
                    <button
                        onClick={() => setSearchQuery("")}
                        style={{
                            marginLeft: "10px",
                            padding: "12px 20px",
                            backgroundColor: "#666",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer"
                        }}
                    >
                        Clear
                    </button>
                )}
            </div>

            {filteredStudents.length === 0 && searchQuery ? (
                <div style={{ textAlign: "center", padding: "60px", backgroundColor: "#fafafa", borderRadius: "8px" }}>
                    <p style={{ fontSize: "18px", color: "#999" }}>No students found matching "{searchQuery}"</p>
                    <button onClick={() => setSearchQuery("")} style={{
                        marginTop: "20px",
                        padding: "12px 24px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer"
                    }}>
                        Clear Search
                    </button>
                </div>
            ) : filteredStudents.length === 0 ? (
                <div style={{ textAlign: "center", padding: "60px", backgroundColor: "#fafafa", borderRadius: "8px" }}>
                    <p style={{ fontSize: "18px", color: "#999" }}>No students registered yet</p>
                    <button onClick={() => nav("/add-student")} style={{
                        marginTop: "20px",
                        padding: "12px 24px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer"
                    }}>
                        Add First Student
                    </button>
                </div>
            ) : (
                <div style={{ backgroundColor: "#fff", borderRadius: "8px", border: "1px solid #ddd", overflow: "hidden" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead style={{ backgroundColor: "#f5f5f5" }}>
                            <tr>
                                <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd" }}>Photo</th>
                                <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd" }}>Name</th>
                                <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd" }}>Reg No</th>
                                <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd" }}>Photos</th>
                                <th style={{ padding: "15px", textAlign: "center", borderBottom: "2px solid #ddd" }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map((s, index) => (
                                <tr key={s.id} style={{ backgroundColor: index % 2 === 0 ? "#fff" : "#fafafa" }}>
                                    <td style={{ padding: "12px" }}>
                                        {s.image ? (
                                            <img src={`http://127.0.0.1:8000${s.image}`} alt={s.name}
                                                style={{ width: "50px", height: "50px", borderRadius: "50%", objectFit: "cover" }} />
                                        ) : (
                                            <div style={{ width: "50px", height: "50px", borderRadius: "50%", backgroundColor: "#ddd", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", color: "#666" }}>
                                                {s.name.charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                    </td>
                                    <td style={{ padding: "12px", fontWeight: "500" }}>{s.name}</td>
                                    <td style={{ padding: "12px", color: "#666" }}>{s.reg_no}</td>
                                    <td style={{ padding: "12px", color: "#666" }}>{s.photos?.length || 0} images</td>
                                    <td style={{ padding: "12px" }}>{s.name}</td>
                                    <td style={{ padding: "12px" }}>{s.reg_no}</td>
                                    <td style={{ padding: "12px" }}>{s.photos?.length || 0}</td>
                                    <td style={{ padding: "12px", textAlign: "center" }}>
                                        <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
                                            <button
                                                onClick={() => nav(`/student/${s.id}`)}
                                                style={{
                                                    padding: "8px 16px",
                                                    backgroundColor: "#2196F3",
                                                    color: "white",
                                                    border: "none",
                                                    borderRadius: "4px",
                                                    cursor: "pointer",
                                                    fontSize: "13px"
                                                }}
                                            >
                                                View
                                            </button>
                                            <button
                                                onClick={() => nav(`/edit-student/${s.id}`)}
                                                style={{
                                                    padding: "8px 16px",
                                                    backgroundColor: "#4CAF50",
                                                    color: "white",
                                                    border: "none",
                                                    borderRadius: "4px",
                                                    cursor: "pointer",
                                                    fontSize: "13px"
                                                }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(s.id)}
                                                style={{
                                                    padding: "8px 16px",
                                                    backgroundColor: "#f44336",
                                                    color: "white",
                                                    border: "none",
                                                    borderRadius: "4px",
                                                    cursor: "pointer",
                                                    fontSize: "13px"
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
            )}
        </div>
    );
}

