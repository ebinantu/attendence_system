// src/components/Sidebar.js
import React from "react";
import { Link } from "react-router-dom";

export default function Sidebar() {
    return (
        <aside style={{
            width: 220, background: "#111827", color: "white", padding: 20, minHeight: "100vh"
        }}>
            <h2 style={{ marginTop: 0 }}>Admin</h2>

            <nav style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 12 }}>
                <Link to="/" style={{ color: "white", textDecoration: "none" }}>Dashboard</Link>
                <Link to="/add-student" style={{ color: "white", textDecoration: "none" }}>Add Student</Link>
                <Link to="/students" style={{ color: "white", textDecoration: "none" }}>Student List</Link>
                <Link to="/mark-attendance" style={{ color: "white", textDecoration: "none" }}>Mark Attendance</Link>
                <Link to="/attendance-history" style={{ color: "white", textDecoration: "none" }}>Attendance History</Link>
            </nav>
        </aside>
    );
}
