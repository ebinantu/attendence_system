import React from "react";
import { Link } from "react-router-dom";

export default function StudentSidebar() {
    const isLoggedIn = !!localStorage.getItem("studentToken");

    if (!isLoggedIn) return null; // sidebar hidden if not logged in

    return (
        <aside style={{
            width: "220px",
            backgroundColor: "#0d47a1",
            color: "white",
            padding: "20px",
            minHeight: "calc(100vh - 60px)"
        }}>
            <h3 style={{ marginTop: 0, fontSize: "16px", opacity: 0.8 }}>Student Menu</h3>

            <nav style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <Link to="/student/dashboard" style={{
                    color: "white",
                    textDecoration: "none",
                    padding: "10px",
                    borderRadius: "4px",
                    backgroundColor: "rgba(255,255,255,0.1)"
                }}>
                    My Dashboard
                </Link>

                <Link to="/student/calendar" style={{
                    color: "white",
                    textDecoration: "none",
                    padding: "10px",
                    borderRadius: "4px",
                    backgroundColor: "rgba(255,255,255,0.1)"
                }}>
                    Calendar View
                </Link>

                <Link to="/student/special-entry-form" style={{
                    color: "white",
                    textDecoration: "none",
                    padding: "10px",
                    borderRadius: "4px",
                    backgroundColor: "rgba(255,255,255,0.1)"
                }}>
                    Submit Request
                </Link>

                <Link to="/student/special-entries" style={{
                    color: "white",
                    textDecoration: "none",
                    padding: "10px",
                    borderRadius: "4px",
                    backgroundColor: "rgba(255,255,255,0.1)"
                }}>
                    My Requests
                </Link>

                <Link to="/student/change-password" style={{
                    color: "white",
                    textDecoration: "none",
                    padding: "10px",
                    borderRadius: "4px",
                    backgroundColor: "rgba(255,255,255,0.1)"
                }}>
                    Change Password
                </Link>
            </nav>
        </aside>
    );
}