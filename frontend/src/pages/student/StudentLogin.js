import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaUserGraduate, FaLock } from "react-icons/fa";
import "./StudentLogin.css";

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

        try {
            const response = await axios.post("http://127.0.0.1:8000/api/student/login/", {
                student_id: studentId,
                password: password,
            });

            localStorage.setItem("studentToken", response.data.token);
            localStorage.setItem("studentInfo", JSON.stringify(response.data.student));
            navigate("/student/dashboard");
        } catch (err) {
            setError(err.response?.data?.error || "Invalid credentials.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
           

            <div className="login-glass-card">
                <div className="login-header">
                    <FaUserGraduate className="main-icon" />
                    <h2>Student Login</h2>
                    <p>Attendance Management System</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form onSubmit={handleLogin} className="login-form">
                    <div className="input-group">
                        <label>Student ID</label>
                        <div className="input-wrapper">
                            <FaUserGraduate className="input-icon" />
                            <input
                                type="text"
                                value={studentId}
                                onChange={(e) => setStudentId(e.target.value)}
                                placeholder="Enter your ID"
                                required
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <div className="input-wrapper">
                            <FaLock className="input-icon" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="login-submit-btn" disabled={loading}>
                        {loading ? "Verifying..." : "Login"}
                    </button>
                </form>
            </div>
        </div>
    );
}