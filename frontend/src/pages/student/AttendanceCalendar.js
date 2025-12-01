import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function AttendanceCalendar() {
    const [attendanceData, setAttendanceData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentDate, setCurrentDate] = useState(new Date());
    const navigate = useNavigate();

    useEffect(() => {
        fetchAttendanceHistory();
    }, [currentDate]);

    const fetchAttendanceHistory = async () => {
        const token = localStorage.getItem("studentToken");

        if (!token) {
            navigate("/student/login");
            return;
        }

        try {
            const month = currentDate.getMonth() + 1;
            const year = currentDate.getFullYear();

            const response = await axios.get(
                `http://127.0.0.1:8000/api/student/attendance-history/?student_id=${token}&month=${month}&year=${year}`
            );
            setAttendanceData(response.data.records);
        } catch (err) {
            console.error("Failed to load attendance history", err);
        } finally {
            setLoading(false);
        }
    };

    const getDaysInMonth = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        return new Date(year, month, 1).getDay();
    };

    const getAttendanceForDate = (day) => {
        const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return attendanceData.find(record => record.timestamp.startsWith(dateStr));
    };

    const previousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    };

    const renderCalendar = () => {
        const daysInMonth = getDaysInMonth();
        const firstDay = getFirstDayOfMonth();
        const days = [];

        // Empty cells for days before month starts
        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} style={{ padding: "10px" }}></div>);
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const attendance = getAttendanceForDate(day);
            const isToday = day === new Date().getDate() &&
                currentDate.getMonth() === new Date().getMonth() &&
                currentDate.getFullYear() === new Date().getFullYear();

            let backgroundColor = "#fff";
            let borderColor = "#ddd";
            let color = "#333";

            if (attendance) {
                if (attendance.is_late) {
                    backgroundColor = "#fff3e0";
                    borderColor = "#FF9800";
                    color = "#FF9800";
                } else {
                    backgroundColor = "#e8f5e9";
                    borderColor = "#4CAF50";
                    color = "#4CAF50";
                }
            }

            if (isToday) {
                borderColor = "#2196F3";
            }

            days.push(
                <div
                    key={day}
                    style={{
                        padding: "15px",
                        border: `2px solid ${borderColor}`,
                        borderRadius: "8px",
                        backgroundColor,
                        textAlign: "center",
                        cursor: attendance ? "pointer" : "default",
                        position: "relative",
                        minHeight: "60px"
                    }}
                    onClick={() => attendance && alert(`${attendance.entry_type} at ${new Date(attendance.timestamp).toLocaleTimeString()}`)}
                >
                    <div style={{ fontWeight: isToday ? "bold" : "normal", color }}>
                        {day}
                    </div>
                    {attendance && (
                        <div style={{ fontSize: "20px", marginTop: "5px" }}>
                            {attendance.is_late ? "⚠️" : "✓"}
                        </div>
                    )}
                </div>
            );
        }

        return days;
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading calendar...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1000px", margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
                <button
                    onClick={() => navigate("/student/dashboard")}
                    style={{
                        padding: "10px 20px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer"
                    }}
                >
                    ← Back to Dashboard
                </button>

                <h2 style={{ margin: 0 }}>Attendance Calendar</h2>

                <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                    <button onClick={previousMonth} style={{
                        padding: "10px 15px",
                        backgroundColor: "#fff",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        cursor: "pointer"
                    }}>
                        ←
                    </button>
                    <span style={{ minWidth: "150px", textAlign: "center", fontWeight: "500" }}>
                        {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={nextMonth} style={{
                        padding: "10px 15px",
                        backgroundColor: "#fff",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        cursor: "pointer"
                    }}>
                        →
                    </button>
                </div>
            </div>

            {/* Legend */}
            <div style={{
                display: "flex",
                gap: "20px",
                marginBottom: "20px",
                justifyContent: "center",
                fontSize: "14px"
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    <div style={{ width: "20px", height: "20px", backgroundColor: "#e8f5e9", border: "2px solid #4CAF50", borderRadius: "4px" }}></div>
                    <span>On Time</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    <div style={{ width: "20px", height: "20px", backgroundColor: "#fff3e0", border: "2px solid #FF9800", borderRadius: "4px" }}></div>
                    <span>Late</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    <div style={{ width: "20px", height: "20px", backgroundColor: "#fff", border: "2px solid #ddd", borderRadius: "4px" }}></div>
                    <span>Absent</span>
                </div>
            </div>

            {/* Calendar Grid */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: "10px",
                backgroundColor: "#fafafa",
                padding: "20px",
                borderRadius: "8px"
            }}>
                {/* Day headers */}
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                    <div key={day} style={{
                        textAlign: "center",
                        fontWeight: "bold",
                        padding: "10px",
                        color: "#666"
                    }}>
                        {day}
                    </div>
                ))}

                {/* Calendar days */}
                {renderCalendar()}
            </div>
        </div>
    );
}
