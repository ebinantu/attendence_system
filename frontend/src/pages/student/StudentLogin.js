import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function StudentLogin() {
    const [studentId, setStudentId] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        if (!studentId || !password) {
            setError("Please enter both Student ID and Password");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post("http://127.0.0.1:8000/api/student/login/", {
                student_id: studentId,
                password: password,
            });

            // Store token and student info
            localStorage.setItem("studentToken", response.data.token);
            localStorage.setItem("studentInfo", JSON.stringify(response.data.student));

            // Redirect to student dashboard
            navigate("/student/dashboard");
        } catch (err) {
            setError(err.response?.data?.error || "Login failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            maxWidth: "400px",
            margin: "50px auto",
            padding: "30px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
        }}>
            <h2 style={{ textAlign: "center", marginBottom: "30px", color: "#333" }}>
                Student Login
            </h2>

            {error && (
                <div style={{
                    padding: "10px",
                    marginBottom: "20px",
                    backgroundColor: "#fee",
                    color: "#c33",
                    borderRadius: "4px",
                    border: "1px solid #fcc"
                }}>
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin}>
                <div style={{ marginBottom: "20px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Student ID
                    </label>
                    <input
                        type="text"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            fontSize: "14px"
                        }}
                        placeholder="Enter your student ID"
                    />
                </div>

                <div style={{ marginBottom: "25px" }}>
                    <label style={{ display: "block", marginBottom: "8px", fontWeight: "500" }}>
                        Password
                    </label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            border: "1px solid #ccc",
                            borderRadius: "4px",
                            fontSize: "14px"
                        }}
                        placeholder="Enter your password"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        padding: "12px",
                        backgroundColor: loading ? "#ccc" : "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        fontSize: "16px",
                        fontWeight: "500",
                        cursor: loading ? "not-allowed" : "pointer"
                    }}
                >
                    {loading ? "Logging in..." : "Login"}
                </button>
            </form>

            <div style={{
                marginTop: "20px",
                textAlign: "center",
                paddingTop: "20px",
                borderTop: "1px solid #eee"
            }}>
                <p style={{ fontSize: "14px", color: "#666" }}>
                    Want to mark attendance without login?
                </p>
                <button
                    onClick={() => navigate("/student/quick-attendance")}
                    style={{
                        marginTop: "10px",
                        padding: "10px 20px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer"
                    }}
                >
                    Quick Attendance
                </button>
            </div>
        </div>
    );
}
