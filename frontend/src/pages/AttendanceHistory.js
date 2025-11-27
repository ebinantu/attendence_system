// src/pages/AttendanceHistory.js
import React, { useEffect, useState } from "react";
import api from "../api";

export default function AttendanceHistory() {
    const [records, setRecords] = useState([]);

    useEffect(() => {
        api.get("/attendance/").then(res => setRecords(res.data)).catch(() => setRecords([]));
    }, []);

    return (
        <div>
            <h2>Attendance History</h2>
            <table border="1" cellPadding="8" style={{ background: "white" }}>
                <thead><tr><th>ID</th><th>Student</th><th>Reg No</th><th>Timestamp</th></tr></thead>
                <tbody>
                    {records.map(r => (
                        <tr key={r.id}>
                            <td>{r.id}</td>
                            <td>{r.student_name}</td>
                            <td>{r.reg_no}</td>
                            <td>{new Date(r.timestamp).toLocaleString()}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
