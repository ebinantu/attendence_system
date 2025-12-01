// src/pages/AttendanceHistory.js
import React, { useEffect, useState } from "react";
import api from "../api";

export default function AttendanceHistory() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all"); // all, today, week

    useEffect(() => {
        api.get("/attendance/")
            .then(res => setRecords(res.data))
            .catch(() => setRecords([]))
            .finally(() => setLoading(false));
    }, []);

    const getFilteredRecords = () => {
        if (filter === "today") {
            const today = new Date().toDateString();
            return records.filter(r => new Date(r.timestamp).toDateString() === today);
        } else if (filter === "week") {
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            return records.filter(r => new Date(r.timestamp) >= weekAgo);
        }
        return records;
    };

    const filteredRecords = getFilteredRecords();

    if (loading) {
        return <div style={{ padding: "40px", textAlign: "center" }}>Loading...</div>;
    }

    return (
        <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
            <div style={{ marginBottom: "30px" }}>
                <h2 style={{ margin: 0 }}>Attendance History</h2>
                <p style={{ margin: "5px 0 0 0", color: "#666" }}>
                    Total records: {records.length}
                </p>
            </div>

            {/* Filter Tabs */}
            <div style={{ display: "flex", gap: "10px", marginBottom: "30px" }}>
                {["all", "today", "week"].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        style={{
                            padding: "10px 20px",
                            backgroundColor: filter === f ? "#2196F3" : "transparent",
                            color: filter === f ? "white" : "#666",
                            border: filter === f ? "none" : "1px solid #ddd",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontWeight: filter === f ? "500" : "normal",
                            textTransform: "capitalize"
                        }}
                    >
                        {f} {f === "all" && `(${records.length})`}
                        {f === "today" && `(${getFilteredRecords().length})`}
                        {f === "week" && `(${getFilteredRecords().length})`}
                    </button>
                ))}
            </div>

            {filteredRecords.length === 0 ? (
                <div style={{ textAlign: "center", padding: "60px", backgroundColor: "#fafafa", borderRadius: "8px" }}>
                    <p style={{ fontSize: "18px", color: "#999" }}>No attendance records found</p>
                </div>
            ) : (
                <div style={{ backgroundColor: "#fff", borderRadius: "8px", border: "1px solid #ddd", overflow: "hidden" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead style={{ backgroundColor: "#f5f5f5" }}>
                            <tr>
                                <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd" }}>Student</th>
                                <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd" }}>Reg No</th>
                                <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd" }}>Date</th>
                                <th style={{ padding: "15px", textAlign: "left", borderBottom: "2px solid #ddd" }}>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRecords.map((r, index) => (
                                <tr key={r.id} style={{ backgroundColor: index % 2 === 0 ? "#fff" : "#fafafa" }}>
                                    <td style={{ padding: "12px", fontWeight: "500" }}>{r.student_name}</td>
                                    <td style={{ padding: "12px", color: "#666" }}>{r.reg_no}</td>
                                    <td style={{ padding: "12px", color: "#666" }}>
                                        {new Date(r.timestamp).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: "12px", color: "#666" }}>
                                        {new Date(r.timestamp).toLocaleTimeString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
