import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaChevronLeft, FaChevronRight, FaCheck, FaExclamationTriangle } from "react-icons/fa";
import "./calender.css";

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
        if (!token) { navigate("/student/login"); return; }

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

    const getDaysInMonth = () => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const getFirstDayOfMonth = () => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const getAttendanceForDate = (day) => {
        const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return attendanceData.find(record => record.timestamp.startsWith(dateStr));
    };

    const renderCalendar = () => {
        const daysInMonth = getDaysInMonth();
        const firstDay = getFirstDayOfMonth();
        const days = [];

        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const attendance = getAttendanceForDate(day);
            const isToday = day === new Date().getDate() &&
                currentDate.getMonth() === new Date().getMonth() &&
                currentDate.getFullYear() === new Date().getFullYear();

            let statusClass = attendance ? (attendance.is_late ? "late" : "on-time") : "";
            if (isToday) statusClass += " today";

            days.push(
                <div 
                    key={day} 
                    className={`calendar-day ${statusClass}`}
                    onClick={() => attendance && alert(`${attendance.entry_type} at ${new Date(attendance.timestamp).toLocaleTimeString()}`)}
                >
                    <span className="day-number">{day}</span>
                    {attendance && (
                        <div className="status-indicator">
                            {attendance.is_late ? <FaExclamationTriangle /> : <FaCheck />}
                        </div>
                    )}
                </div>
            );
        }
        return days;
    };

    if (loading) return <div className="loader-container"><div className="loader"></div></div>;

    return (
        <div className="dashboard-content-theme">
            <div className="calendar-page-wrapper">
                {/* Header Section */}
                <div className="calendar-header">
                    <button className="btn-secondary" onClick={() => navigate("/student/dashboard")}>
                        <FaArrowLeft /> Back
                    </button>
                    
                    <div className="month-picker">
                        <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}>
                            <FaChevronLeft />
                        </button>
                        <h2>{currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
                        <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}>
                            <FaChevronRight />
                        </button>
                    </div>
                </div>

                {/* Legend */}
                <div className="calendar-legend">
                    <div className="legend-item"><span className="dot on-time"></span> On Time</div>
                    <div className="legend-item"><span className="dot late"></span> Late</div>
                    <div className="legend-item"><span className="dot absent"></span> No Record</div>
                </div>

                {/* Calendar Card */}
                <div className="calendar-glass-card">
                    <div className="calendar-grid-header">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                            <div key={day} className="day-label">{day}</div>
                        ))}
                    </div>
                    <div className="calendar-grid">
                        {renderCalendar()}
                    </div>
                </div>
            </div>
        </div>
    );
}