import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function StudentDashboard() {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        const token = localStorage.getItem("studentToken");

        if (!token) {
            navigate("/student/login");
            return;
        }

        try {
            const response = await axios.get(
                `http://127.0.0.1:8000/api/student/dashboard/?student_id=${token}`
            );
            setDashboardData(response.data);
        } catch (err) {
            setError("Failed to load dashboard data");
            if (err.response?.status === 404 || err.response?.status === 400) {
                localStorage.removeItem("studentToken");
                localStorage.removeItem("studentInfo");
                navigate("/student/login");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("studentToken");
        localStorage.removeItem("studentInfo");
        navigate("/student/login");
    };

    if (loading) {
        return (
            <div style={{ padding: "40px", textAlign: "center" }}>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    if (error || !dashboardData) {
        return (
            <div style={{ padding: "40px", textAlign: "center", color: "#f44336" }}>
                <p>{error || "Failed to load data"}</p>
                <button onClick={handleLogout}>Back to Login</button>
            </div>
        );
    }

    const { student, today, week, month, recent_attendance } = dashboardData;

    return (
        <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "30px"
            }}>
                <div>
                    <h2 style={{ margin: 0 }}>My Dashboard</h2>
                    <p style={{ margin: "5px 0 0 0", color: "#666" }}>
                        Welcome, {student.name} ({student.reg_no})
                    </p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                    <button
                        onClick={() => navigate("/student/calendar")}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#2196F3",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer"
                        }}
                    >
                        📅 Calendar View
                    </button>
                    <button
                        onClick={() => navigate("/student/special-entries")}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#FF9800",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer"
                        }}
                    >
                        📝 My Requests
                    </button>
                    <button
                        onClick={handleLogout}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: "#f44336",
                            color: "white",
                            border: "none",
                            borderRadius: "4px",
                            cursor: "pointer"
                        }}
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Today's Status */}
            <div style={{
                padding: "20px",
                marginBottom: "30px",
                backgroundColor: today.marked ? "#e8f5e9" : "#fff3e0",
                border: `2px solid ${today.marked ? "#4CAF50" : "#FF9800"}`,
                borderRadius: "8px"
            }}>
                <h3 style={{ marginTop: 0 }}>
                    Today's Attendance
                </h3>
                {today.marked ? (
                    <div>
                        <p style={{ fontSize: "18px", fontWeight: "500", color: "#4CAF50", margin: 0 }}>
                            ✓ Marked {today.is_late ? "(Late)" : "(On Time)"}
                        </p>
                        <p style={{ fontSize: "14px", color: "#666", margin: "5px 0 0 0" }}>
                            Time: {new Date(today.timestamp).toLocaleTimeString()}
                        </p>
                    </div>
                ) : (
                    <p style={{ fontSize: "18px", fontWeight: "500", color: "#FF9800", margin: 0 }}>
                        ⚠ Not marked yet
                    </p>
                )}
            </div>

            {/* Stats Cards */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "20px",
                marginBottom: "30px"
            }}>
                {/* This Week */}
                <div style={{
                    padding: "20px",
                    backgroundColor: "#fff",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                }}>
                    <h4 style={{ marginTop: 0, color: "#666" }}>This Week</h4>
                    <p style={{ fontSize: "36px", fontWeight: "bold", margin: "10px 0", color: "#2196F3" }}>
                        {week.count}
                    </p>
                    <p style={{ margin: 0, color: "#666" }}>
                        {week.percentage}% attendance
                    </p>
                </div>

                {/* This Month */}
                <div style={{
                    padding: "20px",
                    backgroundColor: "#fff",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                }}>
                    <h4 style={{ marginTop: 0, color: "#666" }}>This Month</h4>
                    <p style={{ fontSize: "36px", fontWeight: "bold", margin: "10px 0", color: "#4CAF50" }}>
                        {month.count}
                    </p>
                    <p style={{ margin: 0, color: "#666" }}>
                        {month.percentage}% attendance
                    </p>
                </div>
            </div>

            {/* Recent Attendance */}
            <div style={{
                backgroundColor: "#fff",
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "20px"
            }}>
                <h3 style={{ marginTop: 0 }}>Recent Attendance</h3>
                {recent_attendance.length > 0 ? (
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ borderBottom: "2px solid #ddd" }}>
                                <th style={{ padding: "10px", textAlign: "left" }}>Date</th>
                                <th style={{ padding: "10px", textAlign: "left" }}>Time</th>
                                <th style={{ padding: "10px", textAlign: "left" }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recent_attendance.map((record, index) => (
                                <tr key={record.id} style={{
                                    borderBottom: "1px solid #eee",
                                    backgroundColor: index % 2 === 0 ? "#fafafa" : "#fff"
                                }}>
                                    <td style={{ padding: "10px" }}>
                                        {new Date(record.timestamp).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: "10px" }}>
                                        {new Date(record.timestamp).toLocaleTimeString()}
                                    </td>
                                    <td style={{ padding: "10px" }}>
                                        <span style={{
                                            padding: "4px 12px",
                                            borderRadius: "12px",
                                            fontSize: "12px",
                                            backgroundColor: record.is_late ? "#fff3e0" : "#e8f5e9",
                                            color: record.is_late ? "#FF9800" : "#4CAF50",
                                            fontWeight: "500"
                                        }}>
                                            {record.entry_type === "ON_TIME" ? "On Time" :
                                                record.entry_type === "LATE" ? "Late" : "Special"}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p style={{ color: "#666", textAlign: "center", padding: "20px" }}>
                        No attendance records yet
                    </p>
                )}
            </div>

            {/* Quick Actions */}
            <div style={{
                marginTop: "30px",
                padding: "20px",
                backgroundColor: "#f5f5f5",
                borderRadius: "8px"
            }}>
                <h3 style={{ marginTop: 0 }}>Quick Actions</h3>
                <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
                    <button
                        onClick={() => navigate("/student/special-entry-form")}
                        style={{
                            padding: "15px 25px",
                            backgroundColor: "#9C27B0",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500"
                        }}
                    >
                        Submit Excuse/Request
                    </button>
                    <button
                        onClick={() => navigate("/student/quick-attendance")}
                        style={{
                            padding: "15px 25px",
                            backgroundColor: "#4CAF50",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500"
                        }}
                    >
                        Mark Attendance
                    </button>
                </div>
            </div>
        </div>
    );
}
