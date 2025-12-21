import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

export default function EditStudent() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [student, setStudent] = useState({
        name: "",
        reg_no: "",
        student_id: "",
        password: "",
        department: "",
        teacher: ""
    });
    const [departments, setDepartments] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [filteredTeachers, setFilteredTeachers] = useState([]);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    useEffect(() => {
        loadStudent();
        loadDepartmentsAndTeachers();
    }, [id]);

    // Filter teachers when department changes
    useEffect(() => {
        if (student.department) {
            const teachersInDept = teachers.filter(t => t.department === parseInt(student.department));
            setFilteredTeachers(teachersInDept);
        } else {
            setFilteredTeachers([]);
        }
    }, [student.department, teachers]);

    const loadDepartmentsAndTeachers = async () => {
        try {
            const [deptRes, teacherRes] = await Promise.all([
                api.get('/departments/'),
                api.get('/teachers/')
            ]);
            setDepartments(deptRes.data);
            setTeachers(teacherRes.data);
        } catch (err) {
            console.error('Failed to load data:', err);
        }
    };

    const loadStudent = async () => {
        try {
            const res = await api.get("/students/");
            const foundStudent = res.data.find(s => s.id === Number(id));
            if (foundStudent) {
                setStudent({
                    name: foundStudent.name,
                    reg_no: foundStudent.reg_no,
                    student_id: foundStudent.student_id || "",
                    department: foundStudent.department || "",
                    teacher: foundStudent.teacher || "",
                    password: ""
                });
            } else {
                setMessage("Student not found");
                setMessageType("error");
            }
        } catch (error) {
            setMessage("Error loading student");
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");

        try {
            const formData = new FormData();
            formData.append("name", student.name);
            formData.append("reg_no", student.reg_no);
            if (student.student_id) {
                formData.append("student_id", student.student_id);
            }
            if (student.password) {
                formData.append("password", student.password);
            }
            if (student.department) {
                formData.append("department", student.department);
            }
            if (student.teacher) {
                formData.append("teacher", student.teacher);
            }

            await api.post(`/students/${id}/update/`, formData);

            setMessage("✓ Student updated successfully!");
            setMessageType("success");

            setTimeout(() => navigate("/students"), 1500);
        } catch (error) {
            setMessage("✗ Error updating student: " + (error.response?.data?.error || error.message));
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{ marginBottom: "30px" }}>
                <h2 style={{ margin: "0 0 10px 0" }}>Edit Student Profile</h2>
                <p style={{ margin: 0, color: "#666" }}>Update student information</p>
            </div>

            {/* Message Display */}
            {message && (
                <div style={{
                    padding: "15px",
                    marginBottom: "20px",
                    backgroundColor: messageType === "success" ? "#e8f5e9" : "#ffebee",
                    color: messageType === "success" ? "#2e7d32" : "#c62828",
                    borderRadius: "6px",
                    border: `2px solid ${messageType === "success" ? "#4CAF50" : "#f44336"}`
                }}>
                    {message}
                </div>
            )}

            {/* Edit Form */}
            <form onSubmit={handleSubmit}>
                <div style={{
                    backgroundColor: "#fff",
                    padding: "30px",
                    borderRadius: "12px",
                    border: "1px solid #ddd",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
                }}>
                    <h3 style={{ marginTop: 0, marginBottom: "25px", color: "#333" }}>
                        Basic Information
                    </h3>

                    {/* Name Field */}
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "500",
                            color: "#333"
                        }}>
                            Student Name <span style={{ color: "#f44336" }}>*</span>
                        </label>
                        <input
                            type="text"
                            value={student.name}
                            onChange={(e) => setStudent({ ...student, name: e.target.value })}
                            required
                            style={{
                                width: "100%",
                                padding: "12px",
                                fontSize: "14px",
                                border: "1px solid #ccc",
                                borderRadius: "6px",
                                boxSizing: "border-box"
                            }}
                        />
                    </div>

                    {/* Registration Number Field */}
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "500",
                            color: "#333"
                        }}>
                            Registration Number <span style={{ color: "#f44336" }}>*</span>
                        </label>
                        <input
                            type="text"
                            value={student.reg_no}
                            onChange={(e) => setStudent({ ...student, reg_no: e.target.value })}
                            required
                            style={{
                                width: "100%",
                                padding: "12px",
                                fontSize: "14px",
                                border: "1px solid #ccc",
                                borderRadius: "6px",
                                boxSizing: "border-box"
                            }}
                        />
                    </div>

                    <hr style={{ margin: "30px 0", borderColor: "#e0e0e0" }} />

                    <h3 style={{ marginTop: 0, marginBottom: "20px", color: "#333" }}>
                        Department & Teacher Assignment
                    </h3>

                    {/* Department Selection */}
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "500",
                            color: "#333"
                        }}>
                            Department
                        </label>
                        <select
                            value={student.department}
                            onChange={(e) => setStudent({ ...student, department: e.target.value })}
                            style={{
                                width: "100%",
                                padding: "12px",
                                fontSize: "14px",
                                border: "1px solid #ccc",
                                borderRadius: "6px",
                                boxSizing: "border-box"
                            }}
                        >
                            <option value="">No Department</option>
                            {departments.map(dept => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.name} ({dept.code})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Teacher Selection */}
                    {student.department && (
                        <div style={{ marginBottom: "30px" }}>
                            <label style={{
                                display: "block",
                                marginBottom: "8px",
                                fontWeight: "500",
                                color: "#333"
                            }}>
                                Assign to Teacher
                            </label>
                            <select
                                value={student.teacher}
                                onChange={(e) => setStudent({ ...student, teacher: e.target.value })}
                                style={{
                                    width: "100%",
                                    padding: "12px",
                                    fontSize: "14px",
                                    border: "1px solid #ccc",
                                    borderRadius: "6px",
                                    boxSizing: "border-box"
                                }}
                            >
                                <option value="">No Teacher</option>
                                {filteredTeachers.map(t => (
                                    <option key={t.id} value={t.id}>
                                        {t.name} ({t.username})
                                    </option>
                                ))}
                            </select>
                            {filteredTeachers.length === 0 && (
                                <p style={{ marginTop: "6px", fontSize: "12px", color: "#f44336" }}>
                                    No teachers assigned to this department
                                </p>
                            )}
                        </div>
                    )}

                    <hr style={{ margin: "30px 0", borderColor: "#e0e0e0" }} />

                    <h3 style={{ marginTop: 0, marginBottom: "15px", color: "#333" }}>
                        Portal Access (Optional)
                    </h3>
                    <p style={{ marginBottom: "20px", fontSize: "14px", color: "#666" }}>
                        Update student portal credentials. Leave password blank to keep current password.
                    </p>

                    {/* Student ID Field */}
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "500",
                            color: "#333"
                        }}>
                            Student ID (Login Username)
                        </label>
                        <input
                            type="text"
                            value={student.student_id}
                            onChange={(e) => setStudent({ ...student, student_id: e.target.value })}
                            placeholder="e.g., student123"
                            style={{
                                width: "100%",
                                padding: "12px",
                                fontSize: "14px",
                                border: "1px solid #ccc",
                                borderRadius: "6px",
                                boxSizing: "border-box"
                            }}
                        />
                    </div>

                    {/* Password Field */}
                    <div style={{ marginBottom: "30px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "8px",
                            fontWeight: "500",
                            color: "#333"
                        }}>
                            New Password
                        </label>
                        <input
                            type="password"
                            value={student.password}
                            onChange={(e) => setStudent({ ...student, password: e.target.value })}
                            placeholder="Leave blank to keep current password"
                            style={{
                                width: "100%",
                                padding: "12px",
                                fontSize: "14px",
                                border: "1px solid #ccc",
                                borderRadius: "6px",
                                boxSizing: "border-box"
                            }}
                        />
                        <p style={{ marginTop: "6px", fontSize: "12px", color: "#666" }}>
                            Only fill this if you want to change the password
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                        <button
                            type="button"
                            onClick={() => navigate("/students")}
                            style={{
                                padding: "12px 24px",
                                backgroundColor: "#666",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: "pointer",
                                fontSize: "14px",
                                fontWeight: "500"
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                padding: "12px 32px",
                                backgroundColor: saving ? "#ccc" : "#4CAF50",
                                color: "white",
                                border: "none",
                                borderRadius: "6px",
                                cursor: saving ? "not-allowed" : "pointer",
                                fontSize: "14px",
                                fontWeight: "500"
                            }}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}
