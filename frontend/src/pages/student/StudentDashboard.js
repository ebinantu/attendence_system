import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaCalendarAlt, FaHistory, FaCheckCircle, FaExclamationTriangle, FaClock } from "react-icons/fa";
import "./StudentDashboard.css";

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
        if (!token) { navigate("/student/login"); return; }

        try {
            const response = await axios.get(`http://127.0.0.1:8000/api/student/dashboard/?student_id=${token}`);
            setDashboardData(response.data);
        } catch (err) {
            setError("Failed to load dashboard data");
            if (err.response?.status === 401) navigate("/student/login");
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loader-container"><div className="loader"></div><p>Syncing Data...</p></div>;
    if (error || !dashboardData) return <div className="error-screen">{error}<button onClick={() => window.location.reload()}>Retry</button></div>;

    const { student, today, week, month, recent_attendance } = dashboardData;

    return (
        <div className="dashboard-wrapper">
            {/* Header Section */}
            <header className="dashboard-header">
                <div className="welcome-box">
                    <h1>Dashboard</h1>
                    <p>Welcome back, <span>{student.name}</span></p>
                </div>
                <div className="header-actions">
                    <button className="btn-secondary" onClick={() => navigate("/student/calendar")}>
                        <FaCalendarAlt /> Calendar View
                    </button>
                    <button className="btn-primary" onClick={() => navigate("/student/special-entry-form")}>
                        Submit Excuse
                    </button>
                </div>
            </header>

            {/* Today's Status Card */}
            <section className={`status-card ${today.marked ? 'marked' : 'pending'}`}>
                <div className="status-info">
                    <div className="status-icon">
                        {today.marked ? <FaCheckCircle /> : <FaExclamationTriangle />}
                    </div>
                    <div>
                        <h3>Today's Attendance</h3>
                        <p>{today.marked ? `Marked at ${new Date(today.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : 'Not marked yet'}</p>
                    </div>
                </div>
                {today.marked && today.is_late && <span className="late-tag">Late</span>}
            </section>

            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">This Week</div>
                    <div className="stat-value text-blue">{week.count}</div>
                    <div className="stat-sub">{week.percentage}% Attendance</div>
                    <div className="stat-progress-bg"><div className="stat-progress" style={{width: `${week.percentage}%`, background: '#6366f1'}}></div></div>
                </div>

                <div className="stat-card">
                    <div className="stat-label">This Month</div>
                    <div className="stat-value text-green">{month.count}</div>
                    <div className="stat-sub">{month.percentage}% Attendance</div>
                    <div className="stat-progress-bg"><div className="stat-progress" style={{width: `${month.percentage}%`, background: '#10b981'}}></div></div>
                </div>
            </div>

            {/* Recent Table */}
            <section className="table-container">
                <div className="table-header">
                    <h3><FaHistory /> Recent Activity</h3>
                </div>
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Time</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recent_attendance.map((record) => (
                            <tr key={record.id}>
                                <td>{new Date(record.timestamp).toLocaleDateString()}</td>
                                <td><FaClock className="small-icon" /> {new Date(record.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                                <td>
                                    <span className={`status-pill ${record.entry_type.toLowerCase()}`}>
                                        {record.entry_type.replace('_', ' ')}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </div>
    );
}