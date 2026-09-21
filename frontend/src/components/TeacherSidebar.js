// src/components/TeacherSidebar.js
import React from "react";
import { Link, useLocation } from 'react-router-dom';

export default function TeacherSidebar() {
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
                    Teacher Panel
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
                    <Link to="/teacher/dashboard" style={linkStyle("/teacher/dashboard")}>
                        <span>Dashboard</span>
                    </Link>
                </div>
               
                <div style={{ marginBottom: '8px' }}>
                    <Link to="/teacher/todays-attendance" style={linkStyle("/teacher/todays-attendance")}>
                        <span>Today's Attendance</span>
                    </Link>
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/teacher/students" style={linkStyle("/teacher/students")}>
                        <span>View Students</span>
                    </Link>
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/teacher/attendance-report" style={linkStyle("/teacher/attendance-report")}>
                        <span>Attendance Report</span>
                    </Link>
                </div>

                <div style={{ marginBottom: '8px' }}>
                    <Link to="/teacher/manage-requests" style={linkStyle("/teacher/manage-requests")}>
                        <span>Manage Requests</span>
                    </Link>
                </div>
                <div style={{ marginBottom: '8px' }}>
                    <Link to="/teacher/quick-attendance" style={linkStyle("/teacher/quick-attendance")}>
                        <span>Quick Attendance</span>
                    </Link>
               </div>
                <div style={{ marginBottom: '8px' }}>
                    <Link to="/teacher/mark-attendance" style={linkStyle("/teacher/mark-attendance")}>
                        <span>Manual Attendance</span>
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
                        Quick Tip
                    </div>
                    Use the Attendance Report to track student attendance patterns and generate reports.
                </div>
            </nav>
        </aside>
    );
}
