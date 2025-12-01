import React from "react";
import { Link } from "react-router-dom";

export default function StudentSidebar() {
    const isLoggedIn = !!localStorage.getItem("studentToken");

    return (
        <aside style={{
            width: "220px",
            backgroundColor: "#0d47a1",
            color: "white",
            padding: "20px",
            minHeight: "calc(100vh - 60px)"
        }}>
            <h3 style={{ marginTop: 0, fontSize: "16px", opacity: 0.8 }}>Quick Access</h3>

            <nav style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <Link to="/student/quick-attendance" style={{
                    color: "white",
                    textDecoration: "none",
                    padding: "10px",
                    borderRadius: "4px",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    transition: "background-color 0.2s"
                }}>
                    Quick Attendance
                </Link>

                {isLoggedIn ? (
                    <>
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
                    </>
                ) : (
                    <Link to="/student/login" style={{
                        color: "white",
                        textDecoration: "none",
                        padding: "10px",
                        borderRadius: "4px",
                        backgroundColor: "rgba(255,255,255,0.1)"
                    }}>
                        Login
                    </Link>
                )}
            </nav>

            <hr style={{ margin: "20px 0", borderColor: "rgba(255,255,255,0.2)" }} />

            <div style={{ fontSize: "12px", opacity: 0.7 }}>
                <p style={{ margin: "5px 0" }}>Tip:</p>
                <p style={{ margin: "5px 0", lineHeight: "1.5" }}>
                    You can mark attendance without logging in using Quick Attendance.
                </p>
            </div>
        </aside>
    );
}
