import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            // For demo purposes, using hardcoded credentials
            // In production, this should call a backend API
            if (username === "admin" && password === "admin123") {
                // Store admin token
                localStorage.setItem("adminToken", "demo-admin-token");
                localStorage.setItem("adminInfo", JSON.stringify({ username: "admin", role: "admin" }));

                // Redirect to dashboard
                navigate("/dashboard");
            } else {
                setError("Invalid username or password");
            }
        } catch (err) {
            setError("Login failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#f5f5f5"
        }}>
            <div style={{
                width: "100%",
                maxWidth: "400px",
                padding: "40px",
                backgroundColor: "#fff",
                borderRadius: "8px",
                boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
            }}>
                <div style={{ textAlign: "center", marginBottom: "30px" }}>
                    <h2 style={{ margin: 0, color: "#2c3e50" }}>Admin Login</h2>
                    <p style={{ margin: "10px 0 0 0", color: "#666" }}>
                        Facial Attendance System
                    </p>
                </div>

                {error && (
                    <div style={{
                        padding: "12px",
                        marginBottom: "20px",
                        backgroundColor: "#ffebee",
                        color: "#f44336",
                        borderRadius: "4px",
                        border: "1px solid #f44336",
                        textAlign: "center"
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div style={{ marginBottom: "20px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#333" }}>
                            Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            placeholder="Enter username"
                            style={{
                                width: "100%",
                                padding: "12px",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                fontSize: "14px"
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: "25px" }}>
                        <label style={{ display: "block", marginBottom: "8px", fontWeight: "500", color: "#333" }}>
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            placeholder="Enter password"
                            style={{
                                width: "100%",
                                padding: "12px",
                                border: "1px solid #ccc",
                                borderRadius: "4px",
                                fontSize: "14px"
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            padding: "14px",
                            backgroundColor: loading ? "#ccc" : "#2c3e50",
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
                    marginTop: "30px",
                    padding: "15px",
                    backgroundColor: "#e3f2fd",
                    borderRadius: "4px",
                    fontSize: "13px"
                }}>
                    <strong>Demo Credentials:</strong><br />
                    Username: <code>admin</code><br />
                    Password: <code>admin123</code>
                </div>

                <div style={{ marginTop: "20px", textAlign: "center" }}>
                    <a href="/student/login" style={{ color: "#2196F3", textDecoration: "none", fontSize: "14px" }}>
                        Are you a student? Click here →
                    </a>
                </div>
            </div>
        </div>
    );
}
