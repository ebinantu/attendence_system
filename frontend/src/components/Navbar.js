// src/components/Navbar.js
import React from "react";

export default function Navbar() {
    return (
        <div style={{
            height: 64, background: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "0 20px", boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
        }}>
            <div style={{ fontWeight: 700 }}>Facial Attendance</div>
            <div>Admin</div>
        </div>
    );
}
