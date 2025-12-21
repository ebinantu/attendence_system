// src/components/Sidebar.js
import React from "react";
import { Link, useLocation } from 'react-router-dom';

export default function Sidebar() {
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    const linkStyle = (path) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        color: isActive(path) ? '#fff' : '#bdc3c7',
        textDecoration: 'none',
        borderRadius: '6px',
        backgroundColor: isActive(path) ? '#34495e' : 'transparent',
        transition: 'all 0.2s',
        fontSize: '14px',
        fontWeight: isActive(path) ? '500' : 'normal'
    });

    return (
        <aside style={{
            width: '260px',
            backgroundColor: '#2c3e50',
            color: 'white',
            padding: '24px 16px',
            minHeight: '100vh',
            boxShadow: '2px 0 5px rgba(0,0,0,0.1)'
        }}>
            <div style={{
                padding: '0 8px 20px 8px',
                borderBottom: '1px solid #34495e',
                marginBottom: '24px'
            }}>
                <h3 style={{
                    margin: 0,
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#ecf0f1'
                }}>
                    Admin Panel
                </h3>
                <p style={{
                    margin: '4px 0 0 0',
                    fontSize: '12px',
                    color: '#95a5a6'
                }}>
                    Attendance Management
                </p>
            </div>

            <nav>
                <div style={{ marginBottom: '8px' }}>
                    <Link to="/" style={linkStyle("/")}>
                        <span>Dashboard</span>
                    </Link>
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/students" style={linkStyle("/students")}>
                        <span>Students</span>
                    </Link>
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/add-student" style={linkStyle("/add-student")}>
                        <span>Add Student</span>
                    </Link>
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/teachers" style={linkStyle("/teachers")}>
                        <span>Teachers</span>
                    </Link>
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/add-teacher" style={linkStyle("/add-teacher")}>
                        <span>Add Teacher</span>
                    </Link>
                </div>

                <div style={{
                    margin: '20px 0 12px 0',
                    padding: '0 8px',
                    fontSize: '11px',
                    fontWeight: '600',
                    color: '#7f8c8d',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                }}>
                    Settings
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/attendance-settings" style={linkStyle("/attendance-settings")}>
                        <span>Time Window</span>
                    </Link>
                </div>

                <div style={{
                    margin: '20px 0 12px 0',
                    padding: '0 8px',
                    fontSize: '11px',
                    fontWeight: '600',
                    color: '#7f8c8d',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                }}>
                    Attendance
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/attendance-history" style={linkStyle("/attendance-history")}>
                        <span>Attendance Records</span>
                    </Link>
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/admin-calendar" style={linkStyle("/admin-calendar")}>
                        <span>Calendar View</span>
                    </Link>
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/manage-requests" style={linkStyle("/manage-requests")}>
                        <span>Student Requests</span>
                    </Link>
                </div>

                <div style={{
                    marginTop: '32px',
                    padding: '16px',
                    backgroundColor: '#1a252f',
                    borderRadius: '8px',
                    fontSize: '12px',
                    lineHeight: '1.6',
                    color: '#95a5a6'
                }}>
                    <div style={{ marginBottom: '8px', color: '#ecf0f1', fontWeight: '500' }}>
                        💡 Quick Tip
                    </div>
                    Use the Calendar View to see student attendance patterns over time.
                </div>
            </nav>
        </aside >
    );
}
