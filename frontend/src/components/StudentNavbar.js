import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function StudentNavbar() {
    const navigate = useNavigate();
    const studentInfo = JSON.parse(localStorage.getItem("studentInfo") || "{}");
    const isLoggedIn = !!localStorage.getItem("studentToken");

    const handleLogout = () => {
        localStorage.removeItem("studentToken");
        localStorage.removeItem("studentInfo");

        // Prevent back button from accessing logged-in pages
        window.history.pushState(null, null, window.location.href);
        window.onpopstate = function () {
            window.history.pushState(null, null, window.location.href);
        };

        navigate("/student/login", { replace: true });
    };

    return (
        <nav style={{
            backgroundColor: "#1976d2",
            padding: "15px 30px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}>
            <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                <h3 style={{ margin: 0, color: "white" }}>Student Portal</h3>
                {isLoggedIn && (
                    <span style={{ color: "#e3f2fd", fontSize: "14px" }}>
                        Welcome, {studentInfo.name || "Student"}
                    </span>
                )}
            </div>

            <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
                {!isLoggedIn ? (
                    <Link to="/student/login" style={{
                        color: "white",
                        textDecoration: "none",
                        padding: "8px 16px",
                        backgroundColor: "#2196F3",
                        borderRadius: "4px"
                    }}>
                        Login
                    </Link>
                ) : (
                    <button onClick={handleLogout} style={{
                        color: "white",
                        backgroundColor: "#d32f2f",
                        border: "none",
                        padding: "8px 16px",
                        borderRadius: "4px",
                        cursor: "pointer"
                    }}>
                        Logout
                    </button>
                )}
            </div>
        </nav>
    );
}
