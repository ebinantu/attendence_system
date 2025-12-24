import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        // Check authentication
        const checkAuth = () => {
            const token = localStorage.getItem("adminToken");
            if (!token) {
                navigate("/admin/login", { replace: true });
            }
        };

        checkAuth();

        // Also check on popstate (back button)
        window.addEventListener('popstate', checkAuth);

        return () => {
            window.removeEventListener('popstate', checkAuth);
        };
    }, [navigate]);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/dashboard/stats/");
            setStats(response.data);
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ padding: "40px", textAlign: "center" }}>
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
            <h2 style={{ marginBottom: "10px" }}>Admin Dashboard</h2>
            <p style={{ color: "#666", marginBottom: "30px" }}>
                Overview of today's attendance and student statistics
            </p>

            {/* Stats Cards */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "20px",
                marginBottom: "40px"
            }}>
                {/* Total Students */}
                <div style={{
                    padding: "25px",
                    backgroundColor: "#fff",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                        <div>
                            <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>Total Students</p>
                            <p style={{ margin: "10px 0 0 0", fontSize: "36px", fontWeight: "bold", color: "#2196F3" }}>
                                {stats?.total_students || 0}
                            </p>
                        </div>
                        <span style={{ fontSize: "30px" }}>👥</span>
                    </div>
                </div>

                {/* Present Today */}
                <div style={{
                    padding: "25px",
                    backgroundColor: "#fff",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                        <div>
                            <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>Present Today</p>
                            <p style={{ margin: "10px 0 0 0", fontSize: "36px", fontWeight: "bold", color: "#4CAF50" }}>
                                {stats?.present_today || 0}
                            </p>
                        </div>
                        <span style={{ fontSize: "30px" }}>✓</span>
                    </div>
                </div>

                {/* Absent Today */}
                <div style={{
                    padding: "25px",
                    backgroundColor: "#fff",
                    border: "1px solid #ddd",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                        <div>
                            <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>Absent Today</p>
                            <p style={{ margin: "10px 0 0 0", fontSize: "36px", fontWeight: "bold", color: "#f44336" }}>
                                {stats?.absent_today || 0}
                            </p>
                        </div>
                        <span style={{ fontSize: "30px" }}>✗</span>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div style={{
                backgroundColor: "#fff",
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "25px",
                marginBottom: "40px"
            }}>
                <h3 style={{ marginTop: 0, marginBottom: "20px" }}>Quick Actions</h3>
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "15px"
                }}>
                    <button
                        onClick={() => navigate("/add-student")}
                        style={{
                            padding: "15px 20px",
                            backgroundColor: "#4CAF50",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500"
                        }}
                    >
                        Add New Student
                    </button>
                    <button
                        onClick={() => navigate("/mark-attendance")}
                        style={{
                            padding: "15px 20px",
                            backgroundColor: "#2196F3",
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
                    <button
                        onClick={() => navigate("/students")}
                        style={{
                            padding: "15px 20px",
                            backgroundColor: "#FF9800",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500"
                        }}
                    >
                        View All Students
                    </button>
                    <button
                        onClick={() => navigate("/attendance-history")}
                        style={{
                            padding: "15px 20px",
                            backgroundColor: "#9C27B0",
                            color: "white",
                            border: "none",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "14px",
                            fontWeight: "500"
                        }}
                    >
                        Attendance History
                    </button>
                </div>
            </div>

            {/* Today's Overview */}
            <div style={{
                backgroundColor: "#f5f5f5",
                borderRadius: "8px",
                padding: "25px"
            }}>
                <h3 style={{ marginTop: 0, marginBottom: "15px" }}>Today's Summary</h3>
                <div style={{ display: "flex", gap: "30px", alignItems: "center" }}>
                    <div>
                        <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>Attendance Rate</p>
                        <p style={{ margin: "5px 0 0 0", fontSize: "24px", fontWeight: "bold", color: "#4CAF50" }}>
                            {stats?.total_students > 0
                                ? Math.round((stats.present_today / stats.total_students) * 100)
                                : 0}%
                        </p>
                    </div>
                    <div style={{ flex: 1, height: "30px", backgroundColor: "#e0e0e0", borderRadius: "15px", overflow: "hidden" }}>
                        <div style={{
                            height: "100%",
                            width: `${stats?.total_students > 0 ? (stats.present_today / stats.total_students) * 100 : 0}%`,
                            backgroundColor: "#4CAF50",
                            transition: "width 0.3s ease"
                        }} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
