import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

export default function StudentProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [student, setStudent] = useState(null);
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadStudentData();
    }, [id]);

    const loadStudentData = async () => {
        try {
            const res = await api.get("/students/");
            const foundStudent = res.data.find(x => x.id === Number(id));
            if (foundStudent) {
                setStudent(foundStudent);
                // Fetch student photos
                if (foundStudent.photos && foundStudent.photos.length > 0) {
                    setPhotos(foundStudent.photos);
                }
            }
        } catch (error) {
            console.error("Error loading student:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: "40px", textAlign: "center" }}>
                <div style={{ fontSize: "18px", color: "#666" }}>Loading student profile...</div>
            </div>
        );
    }

    if (!student) {
        return (
            <div style={{ padding: "40px", textAlign: "center" }}>
                <h2 style={{ color: "#f44336" }}>Student Not Found</h2>
                <button
                    onClick={() => navigate("/students")}
                    style={{
                        marginTop: "20px",
                        padding: "12px 24px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "6px",
                        cursor: "pointer"
                    }}
                >
                    Back to Students
                </button>
            </div>
        );
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1000px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "30px"
            }}>
                <h2 style={{ margin: 0 }}>Student Profile</h2>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button
                        onClick={() => navigate(`/edit-student/${student.id}`)}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#4CAF50",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontWeight: "500"
                        }}
                    >
                        Edit Profile
                    </button>
                    <button
                        onClick={() => {
                            // Role-based navigation
                            const adminToken = localStorage.getItem('adminToken');
                            const teacherToken = localStorage.getItem('teacherToken');

                            if (teacherToken) {
                                navigate("/teacher/students");
                            } else {
                                navigate("/students");
                            }
                        }}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#666",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer"
                        }}
                    >
                        Back to List
                    </button>
                </div>
            </div>

            {/* Profile Card */}
            <div style={{
                backgroundColor: "#fff",
                borderRadius: "12px",
                border: "1px solid #ddd",
                overflow: "hidden",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
            }}>
                {/* Banner Section */}
                <div style={{
                    background: "linear-gradient(135deg, #2196F3 0%, #1976d2 100%)",
                    padding: "40px 30px",
                    position: "relative"
                }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "30px" }}>
                        {/* Profile Photo */}
                        <div style={{
                            width: "120px",
                            height: "120px",
                            borderRadius: "50%",
                            border: "4px solid white",
                            overflow: "hidden",
                            backgroundColor: "#fff",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.2)"
                        }}>
                            {student.image ? (
                                <img
                                    src={`http://127.0.0.1:8000${student.image}`}
                                    alt={student.name}
                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                />
                            ) : (
                                <div style={{
                                    width: "100%",
                                    height: "100%",
                                    backgroundColor: "#e0e0e0",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "48px",
                                    color: "#666"
                                }}>
                                    {student.name.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>

                        {/* Student Info */}
                        <div style={{ flex: 1 }}>
                            <h1 style={{ margin: "0 0 10px 0", color: "white", fontSize: "32px" }}>
                                {student.name}
                            </h1>
                            <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
                                <div style={{
                                    backgroundColor: "rgba(255,255,255,0.2)",
                                    padding: "6px 16px",
                                    borderRadius: "20px",
                                    color: "white"
                                }}>
                                    Reg No: {student.reg_no}
                                </div>
                                {student.student_id && (
                                    <div style={{
                                        backgroundColor: "rgba(255,255,255,0.2)",
                                        padding: "6px 16px",
                                        borderRadius: "20px",
                                        color: "white"
                                    }}>
                                        Student ID: {student.student_id}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Details Section */}
                <div style={{ padding: "30px" }}>
                    <h3 style={{ marginTop: 0, marginBottom: "20px", color: "#333" }}>
                        Profile Information
                    </h3>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                        gap: "20px",
                        marginBottom: "30px"
                    }}>
                        <div style={{
                            padding: "20px",
                            backgroundColor: "#f5f5f5",
                            borderRadius: "8px",
                            border: "1px solid #e0e0e0"
                        }}>
                            <div style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}>
                                Registration Number
                            </div>
                            <div style={{ fontSize: "18px", fontWeight: "500", color: "#333" }}>
                                {student.reg_no}
                            </div>
                        </div>

                        {student.student_id && (
                            <div style={{
                                padding: "20px",
                                backgroundColor: "#f5f5f5",
                                borderRadius: "8px",
                                border: "1px solid #e0e0e0"
                            }}>
                                <div style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}>
                                    Portal Access ID
                                </div>
                                <div style={{ fontSize: "18px", fontWeight: "500", color: "#333" }}>
                                    {student.student_id}
                                </div>
                            </div>
                        )}

                        <div style={{
                            padding: "20px",
                            backgroundColor: "#f5f5f5",
                            borderRadius: "8px",
                            border: "1px solid #e0e0e0"
                        }}>
                            <div style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}>
                                Total Photos
                            </div>
                            <div style={{ fontSize: "18px", fontWeight: "500", color: "#333" }}>
                                {photos.length > 0 ? photos.length : (student.image ? "1" : "0")} captured
                            </div>
                        </div>

                        {student.created_at && (
                            <div style={{
                                padding: "20px",
                                backgroundColor: "#f5f5f5",
                                borderRadius: "8px",
                                border: "1px solid #e0e0e0"
                            }}>
                                <div style={{ fontSize: "12px", color: "#666", marginBottom: "5px" }}>
                                    Registered On
                                </div>
                                <div style={{ fontSize: "18px", fontWeight: "500", color: "#333" }}>
                                    {new Date(student.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Photo Gallery */}
                    {photos.length > 0 && (
                        <div>
                            <h3 style={{ marginBottom: "15px", color: "#333" }}>
                                Captured Photos ({photos.length})
                            </h3>
                            <div style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
                                gap: "15px"
                            }}>
                                {photos.map((photo, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            width: "100%",
                                            paddingBottom: "100%",
                                            position: "relative",
                                            borderRadius: "8px",
                                            overflow: "hidden",
                                            border: "2px solid #e0e0e0",
                                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                                        }}
                                    >
                                        <img
                                            src={`http://127.0.0.1:8000${photo.image}`}
                                            alt={`${student.name} - ${index + 1}`}
                                            style={{
                                                position: "absolute",
                                                top: 0,
                                                left: 0,
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover"
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Portal Access Status */}
                    <div style={{
                        marginTop: "30px",
                        padding: "20px",
                        backgroundColor: student.student_id ? "#e8f5e9" : "#fff3e0",
                        borderRadius: "8px",
                        border: `2px solid ${student.student_id ? "#4CAF50" : "#FF9800"}`
                    }}>
                        <h4 style={{ margin: "0 0 10px 0" }}>
                            Portal Access Status
                        </h4>
                        <p style={{ margin: 0, color: "#666" }}>
                            {student.student_id ?
                                `Portal access is enabled. Student can log in with ID: ${student.student_id}` :
                                "Portal access is not enabled for this student."
                            }
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
