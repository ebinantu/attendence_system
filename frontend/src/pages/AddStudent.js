import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import Webcam from "react-webcam";
import { useNavigate } from "react-router-dom";
import api from "../api";

function AddStudent() {
    const [name, setName] = useState("");
    const [regNo, setRegNo] = useState("");
    const [studentId, setStudentId] = useState("");
    const [password, setPassword] = useState("");
    const [department, setDepartment] = useState("");
    const [teacher, setTeacher] = useState("");
    const [departments, setDepartments] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [filteredTeachers, setFilteredTeachers] = useState([]);
    const [enablePortalAccess, setEnablePortalAccess] = useState(false);
    const [images, setImages] = useState([]);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [capturing, setCapturing] = useState(false);
    const [portalCredentials, setPortalCredentials] = useState(null);
    const navigate = useNavigate();

    const webcamRef = useRef(null);

    // Load departments and teachers
    useEffect(() => {
        loadDepartmentsAndTeachers();
    }, []);

    // Filter teachers when department changes
    useEffect(() => {
        if (department) {
            const teachersInDept = teachers.filter(t => t.department === parseInt(department));
            setFilteredTeachers(teachersInDept);
            // Auto-select teacher if only one in department
            if (teachersInDept.length === 1) {
                setTeacher(teachersInDept[0].id.toString());
            } else {
                setTeacher("");
            }
        } else {
            setFilteredTeachers([]);
            setTeacher("");
        }
    }, [department, teachers]);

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

    const captureImages = async (count = 10, interval = 500) => {
        if (capturing) return;
        setCapturing(true);
        setMessage("Capturing photos...");
        setMessageType("");

        const captured = [];
        for (let i = 0; i < count; i++) {
            const imageSrc = webcamRef.current.getScreenshot();
            const blob = await (await fetch(imageSrc)).blob();
            const file = new File([blob], `image_${i}.jpg`, { type: "image/jpeg" });
            captured.push(file);
            await new Promise(res => setTimeout(res, interval));
        }

        setImages(captured);
        setMessage(`✓ Captured ${captured.length} photos successfully!`);
        setMessageType("success");
        setCapturing(false);
    };

    const submitForm = async (e) => {
        e.preventDefault();
        if (images.length === 0) {
            setMessage("⚠ Please capture images first!");
            setMessageType("warning");
            return;
        }

        const formData = new FormData();
        formData.append("name", name);
        formData.append("reg_no", regNo);

        // Add department and teacher
        if (department) formData.append("department", department);
        if (teacher) formData.append("teacher", teacher);

        // Add portal credentials if enabled
        if (enablePortalAccess) {
            if (!studentId || !password) {
                setMessage("⚠ Please provide both Student ID and Password for portal access!");
                setMessageType("warning");
                return;
            }
            formData.append("student_id", studentId);
            formData.append("password", password);
        }

        images.forEach(img => formData.append("images", img));

        try {
            setMessage("Adding student...");
            setMessageType("");
            const response = await axios.post("http://127.0.0.1:8000/api/students/add/", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            setMessage("✓ Student added successfully!");
            setMessageType("success");

            // Show portal credentials if they were set
            if (enablePortalAccess && response.data.portal_login) {
                setPortalCredentials(response.data.portal_login);
                setMessageType("success");
                setMessage("✓ Student added successfully!");
            } else {
                setMessageType("success");
                setMessage("✓ Student added successfully!");
                // Navigate immediately to show the new student in the list
                setTimeout(() => navigate("/students"), 1000);
            }
        } catch (error) {
            setMessage("✗ Error adding student");
            setMessageType("error");
            console.error(error);
        }
    };

    const getMessageStyle = () => {
        const baseStyle = {
            padding: "15px",
            borderRadius: "6px",
            marginBottom: "20px",
            textAlign: "center",
            fontWeight: "500"
        };

        if (messageType === "success") {
            return { ...baseStyle, backgroundColor: "#e8f5e9", color: "#4CAF50", border: "2px solid #4CAF50" };
        } else if (messageType === "error") {
            return { ...baseStyle, backgroundColor: "#ffebee", color: "#f44336", border: "2px solid #f44336" };
        } else if (messageType === "warning") {
            return { ...baseStyle, backgroundColor: "#fff3e0", color: "#FF9800", border: "2px solid #FF9800" };
        }
        return { ...baseStyle, backgroundColor: "#e3f2fd", color: "#2196F3", border: "2px solid #2196F3" };
    };

    return (
        <div style={{ padding: "20px", maxWidth: "700px", margin: "0 auto" }}>
            <div style={{ marginBottom: "30px" }}>
                <button
                    onClick={() => navigate("/students")}
                    style={{
                        padding: "10px 20px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                        marginBottom: "20px"
                    }}
                >
                    ← Back to Students
                </button>

                <h2>Add New Student</h2>
                <p style={{ color: "#666" }}>
                    Register a new student with face recognition
                </p>
            </div>

            {message && <div style={getMessageStyle()}>{message}</div>}

            {/* Display portal credentials after successful creation */}
            {portalCredentials && (
                <div style={{
                    padding: "20px",
                    marginBottom: "20px",
                    backgroundColor: "#e8f5e9",
                    border: "2px solid #4CAF50",
                    borderRadius: "8px"
                }}>
                    <h3 style={{ marginTop: 0, color: "#4CAF50" }}>✓ Student Portal Credentials</h3>
                    <div style={{ backgroundColor: "white", padding: "15px", borderRadius: "4px", marginBottom: "10px" }}>
                        <p style={{ margin: "5px 0", fontSize: "14px", color: "#666" }}>Student ID:</p>
                        <p style={{ margin: "5px 0 15px 0", fontSize: "18px", fontWeight: "bold", fontFamily: "monospace" }}>
                            {portalCredentials.student_id}
                        </p>
                        <p style={{ margin: "5px 0", fontSize: "14px", color: "#666" }}>Password:</p>
                        <p style={{ margin: "5px 0", fontSize: "18px", fontWeight: "bold", fontFamily: "monospace" }}>
                            {password}
                        </p>
                    </div>
                    <p style={{ fontSize: "12px", color: "#666", margin: 0 }}>
                        ⚠ Please save these credentials. The student can use them to login at <strong>/student/login</strong>
                    </p>
                    <button
                        onClick={() => navigate("/students")}
                        style={{
                            marginTop: "15px",
                            padding: "10px 20px",
                            backgroundColor: "#4CAF50",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer"
                        }}
                    >
                        Go to Students List
                    </button>
                </div>
            )}

            <form onSubmit={submitForm} style={{
                backgroundColor: "#fff",
                padding: "30px",
                borderRadius: "8px",
                border: "1px solid #ddd"
            }}>
                {/* Name Input */}
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Student Name *
                    </label>
                    <input
                        type="text"
                        placeholder="Enter full name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "12px",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            fontSize: "14px"
                        }}
                    />
                </div>

                {/* Register Number */}
                <div style={{ marginBottom: "25px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Registration Number *
                    </label>
                    <input
                        type="text"
                        placeholder="Enter registration number"
                        value={regNo}
                        onChange={e => setRegNo(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "12px",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            fontSize: "14px"
                        }}
                    />
                </div>

                {/* Department Selection */}
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Department (Optional)
                    </label>
                    <select
                        value={department}
                        onChange={e => setDepartment(e.target.value)}
                        style={{
                            width: "100%",
                            padding: "12px",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            fontSize: "14px"
                        }}
                    >
                        <option value="">Select Department</option>
                        {departments.map(dept => (
                            <option key={dept.id} value={dept.id}>
                                {dept.name} ({dept.code})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Teacher Selection */}
                {department && (
                    <div style={{ marginBottom: "25px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                            Assign to Teacher (Optional)
                        </label>
                        <select
                            value={teacher}
                            onChange={e => setTeacher(e.target.value)}
                            style={{
                                width: "100%",
                                padding: "12px",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                fontSize: "14px"
                            }}
                        >
                            <option value="">Select Teacher</option>
                            {filteredTeachers.map(t => (
                                <option key={t.id} value={t.id}>
                                    {t.name} ({t.username})
                                </option>
                            ))}
                        </select>
                        {filteredTeachers.length === 0 && (
                            <p style={{ margin: "5px 0 0 0", fontSize: "12px", color: "#f44336" }}>
                                No teachers assigned to this department
                            </p>
                        )}
                    </div>
                )}

                {/* Portal Access Toggle */}
                <div style={{ marginBottom: "20px", padding: "15px", backgroundColor: "#f5f5f5", borderRadius: "6px" }}>
                    <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                        <input
                            type="checkbox"
                            checked={enablePortalAccess}
                            onChange={e => setEnablePortalAccess(e.target.checked)}
                            style={{ marginRight: "10px", width: "18px", height: "18px", cursor: "pointer" }}
                        />
                        <span style={{ fontWeight: "500" }}>Enable Student Portal Access</span>
                    </label>
                    <p style={{ margin: "5px 0 0 28px", fontSize: "12px", color: "#666" }}>
                        Allow this student to login and view their attendance
                    </p>
                </div>

                {/* Portal Credentials (shown when enabled) */}
                {enablePortalAccess && (
                    <div style={{ marginBottom: "25px", padding: "15px", border: "2px dashed #2196F3", borderRadius: "6px" }}>
                        <h4 style={{ marginTop: 0, color: "#2196F3" }}>Student Portal Credentials</h4>

                        <div style={{ marginBottom: "15px" }}>
                            <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                                Student ID (for login) *
                            </label>
                            <input
                                type="text"
                                placeholder="e.g., student1, john_doe"
                                value={studentId}
                                onChange={e => setStudentId(e.target.value)}
                                required={enablePortalAccess}
                                style={{
                                    width: "100%",
                                    padding: "12px",
                                    border: "1px solid #ccc",
                                    borderRadius: "4px",
                                    fontSize: "14px"
                                }}
                            />
                        </div>

                        <div>
                            <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                                Password *
                            </label>
                            <input
                                type="password"
                                placeholder="Create a password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required={enablePortalAccess}
                                style={{
                                    width: "100%",
                                    padding: "12px",
                                    border: "1px solid #ccc",
                                    borderRadius: "4px",
                                    fontSize: "14px"
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* Webcam */}
                <div style={{ marginBottom: "25px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Camera Preview
                    </label>
                    <div style={{
                        border: "2px solid #ddd",
                        borderRadius: "8px",
                        overflow: "hidden",
                        width: "fit-content"
                    }}>
                        <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            width={400}
                            height={300}
                            videoConstraints={{ facingMode: "user" }}
                        />
                    </div>
                </div>

                {/* Capture Button */}
                <button
                    type="button"
                    onClick={() => captureImages(10)}
                    disabled={capturing}
                    style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: capturing ? "#ccc" : "#FF9800",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "16px",
                        fontWeight: "500",
                        cursor: capturing ? "not-allowed" : "pointer",
                        marginBottom: "15px"
                    }}
                >
                    {capturing ? "Capturing..." : "📷 Capture 10 Photos"}
                </button>

                {images.length > 0 && (
                    <p style={{
                        textAlign: "center",
                        color: "#4CAF50",
                        fontWeight: "500",
                        marginBottom: "15px"
                    }}>
                        ✓ {images.length} photos captured
                    </p>
                )}

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={images.length === 0}
                    style={{
                        width: "100%",
                        padding: "14px",
                        backgroundColor: images.length === 0 ? "#ccc" : "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "16px",
                        fontWeight: "500",
                        cursor: images.length === 0 ? "not-allowed" : "pointer"
                    }}
                >
                    ✓ Submit Student
                </button>
            </form>

            {/* Instructions */}
            <div style={{
                marginTop: "30px",
                padding: "20px",
                backgroundColor: "#e3f2fd",
                borderRadius: "6px",
                border: "1px solid #2196F3"
            }}>
                <h4 style={{ marginTop: 0 }}>📌 Instructions</h4>
                <ol style={{ margin: 0, paddingLeft: "20px", lineHeight: "1.8" }}>
                    <li>Enter student's name and registration number</li>
                    <li>(Optional) Enable portal access and set login credentials</li>
                    <li>Position face clearly in the camera view</li>
                    <li>Click "Capture 10 Photos" to take multiple photos</li>
                    <li>Click "Submit Student" to register</li>
                </ol>
            </div>
        </div>
    );
}

export default AddStudent;
