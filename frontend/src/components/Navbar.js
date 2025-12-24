// src/components/Navbar.js
import React from "react";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
    const navigate = useNavigate();
    const isLoggedIn = !!localStorage.getItem("adminToken");
    const adminInfo = JSON.parse(localStorage.getItem("adminInfo") || "{}");

    const handleLogout = () => {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminInfo");

        // Prevent back button from accessing logged-in pages
        window.history.pushState(null, null, window.location.href);
        window.onpopstate = function () {
            window.history.pushState(null, null, window.location.href);
        };

        navigate("/admin/login", { replace: true });
    };

    return (
        <nav style={{
            backgroundColor: '#34495e',
            padding: '16px 32px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            borderBottom: '3px solid #2c3e50'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: '#2196F3',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    color: 'white'
                }}>
                    A
                </div>
                <div>
                    <h3 style={{
                        margin: 0,
                        color: '#ecf0f1',
                        fontSize: '18px',
                        fontWeight: '600'
                    }}>
                        Facial Attendance System
                    </h3>
                    <p style={{
                        margin: '2px 0 0 0',
                        color: '#95a5a6',
                        fontSize: '12px'
                    }}>
                        Administrator Dashboard
                    </p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                {isLoggedIn && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '8px 16px',
                        backgroundColor: '#2c3e50',
                        borderRadius: '6px'
                    }}>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            backgroundColor: '#3498db',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: 'bold',
                            fontSize: '14px'
                        }}>
                            {(adminInfo.username || 'A')[0].toUpperCase()}
                        </div>
                        <div>
                            <div style={{
                                color: '#ecf0f1',
                                fontSize: '14px',
                                fontWeight: '500'
                            }}>
                                {adminInfo.username || 'Admin'}
                            </div>
                            <div style={{
                                color: '#95a5a6',
                                fontSize: '11px'
                            }}>
                                Administrator
                            </div>
                        </div>
                    </div>
                )}
                {isLoggedIn && (
                    <button
                        onClick={handleLogout}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: '#e74c3c',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: '500',
                            transition: 'background-color 0.2s',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}
                        onMouseOver={(e) => e.target.style.backgroundColor = '#c0392b'}
                        onMouseOut={(e) => e.target.style.backgroundColor = '#e74c3c'}
                    >
                        Logout
                    </button>
                )}
            </div>
        </nav>
    );
}
