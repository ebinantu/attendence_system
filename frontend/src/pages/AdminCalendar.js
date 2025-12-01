import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";

export default function AdminCalendar() {
    const [students, setStudents] = useState([]);
    const [filteredStudents, setFilteredStudents] = useState([]);
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [attendanceData, setAttendanceData] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchAttendanceHistory = useCallback(async () => {
        if (!selectedStudent) return;

        try {
            const month = currentDate.getMonth() + 1;
            const year = currentDate.getFullYear();

            const response = await axios.get(
                `http://127.0.0.1:8000/api/student/attendance-history/?student_id=${selectedStudent}&month=${month}&year=${year}`
            );
            setAttendanceData(response.data.records || []);
        } catch (error) {
            console.error("Error fetching attendance:", error);
            setAttendanceData([]);
        }
    }, [selectedStudent, currentDate]);

    useEffect(() => {
        if (selectedStudent) {
            fetchAttendanceHistory();
        }
    }, [selectedStudent, currentDate, fetchAttendanceHistory]);

    const fetchStudents = async () => {
        try {
            const response = await axios.get("http://127.0.0.1:8000/api/students/");
            setStudents(response.data);
            setFilteredStudents(response.data);
            if (response.data.length > 0) {
                setSelectedStudent(response.data[0].student_id);
            }
        } catch (error) {
            console.error("Error fetching students:", error);
        } finally {
            setLoading(false);
        }
    };

    // Filter students based on search query
    const handleSearch = (query) => {
        setSearchQuery(query);
        if (!query.trim()) {
            setFilteredStudents(students);
        } else {
            const filtered = students.filter(student =>
                student.name.toLowerCase().includes(query.toLowerCase()) ||
                student.reg_no.toLowerCase().includes(query.toLowerCase()) ||
                (student.student_id && student.student_id.toLowerCase().includes(query.toLowerCase()))
            );
            setFilteredStudents(filtered);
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

        //Actual days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const attendance = getAttendanceForDate(day);
            const isToday = new Date().getDate() === day &&
                new Date().getMonth() === currentDate.getMonth() &&
                new Date().getFullYear() === currentDate.getFullYear();

            days.push(
                <div
                    key={`day-${day}`}
                    style={{
                        padding: "12px",
                        border: "1px solid #ddd",
                        minHeight: "80px",
                        backgroundColor: attendance ? "#e8f5e9" : "#fff",
                        position: "relative",
                        borderRadius: "4px",
                        ...(isToday && { border: "2px solid #2196F3" })
                    }}
                >
                    <div style={{ fontWeight: "bold", marginBottom: "8px" }}>{day}</div>
                    {attendance && (
                        <div style={{
                            fontSize: "12px",
                            color: "#2e7d32",
                            fontWeight: "500"
                        }}>
                            ✓ Present
                        </div>
                    )}
                </div>
            );
        }

        return days;
    };

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
            <h2 style={{ marginBottom: "10px" }}>Attendance Calendar (Admin)</h2>
            <p style={{ color: "#666", marginBottom: "30px" }}>
                View student attendance in calendar format
            </p>

            {/* Student Selector with Search */}
            <div style={{
                marginBottom: "30px",
                padding: "20px",
                backgroundColor: "#fff",
                border: "1px solid #ddd",
                borderRadius: "8px"
            }}>
                <label style={{ display: "block", marginBottom: "10px", fontWeight: "500" }}>
                    Search & Select Student:
                </label>

                {/* Search Input */}
                <input
                    type="text"
                    placeholder="Search by name, student ID, or reg number..."
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    style={{
                        width: "100%",
                        maxWidth: "400px",
                        padding: "12px",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                        fontSize: "14px",
                        marginBottom: "12px"
                    }}
                />

                {/* Student Dropdown */}
                <select
                    value={selectedStudent || ""}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                    style={{
                        width: "100%",
                        maxWidth: "400px",
                        padding: "12px",
                        border: "1px solid #ccc",
                        borderRadius: "4px",
                        fontSize: "14px"
                    }}
                >
                    {filteredStudents.length === 0 ? (
                        <option>No students found</option>
                    ) : (
                        filteredStudents.map(student => (
                            <option key={student.id} value={student.student_id}>
                                {student.name} ({student.reg_no}) {student.student_id ? `- ID: ${student.student_id}` : ''}
                            </option>
                        ))
                    )}
                </select>

                {filteredStudents.length === 0 && searchQuery && (
                    <p style={{ marginTop: "10px", color: "#f44336", fontSize: "14px" }}>
                        No students match your search
                    </p>
                )}
            </div>

            {/* Calendar Navigation */}
            <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px"
            }}>
                <button
                    onClick={previousMonth}
                    style={{
                        padding: "10px 20px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer"
                    }}
                >
                    ← Previous
                </button>
                <h3 style={{ margin: 0 }}>
                    {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </h3>
                <button
                    onClick={nextMonth}
                    style={{
                        padding: "10px 20px",
                        backgroundColor: "#2196F3",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer"
                    }}
                >
                    Next →
                </button>
            </div>

            {/* Calendar Grid */}
            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: "8px",
                marginBottom: "20px"
            }}>
                {/* Day headers */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} style={{
                        padding: "10px",
                        fontWeight: "bold",
                        textAlign: "center",
                        backgroundColor: "#f5f5f5",
                        borderRadius: "4px"
                    }}>
                        {day}
                    </div>
                ))}

                {/* Calendar days */}
                {renderCalendar()}
            </div>

            {/* Summary */}
            {selectedStudent && students.length > 0 && (
                <div style={{
                    marginTop: "30px",
                    padding: "20px",
                    backgroundColor: "#e3f2fd",
                    borderRadius: "8px"
                }}>
                    <h4 style={{ marginTop: 0 }}>
                        Summary for {students.find(s => s.student_id === selectedStudent)?.name || 'Student'}
                    </h4>
                    <p style={{ margin: "5px 0" }}>
                        Total Days Present: {attendanceData.length}
                    </p>
                    <p style={{ margin: "5px 0", fontSize: "14px", color: "#666" }}>
                        Month: {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </p>
                </div>
            )}
        </div>
    );
}
