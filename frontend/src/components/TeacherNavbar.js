// src/components/TeacherNavbar.js
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function TeacherNavbar() {
    const navigate = useNavigate();

    const teacherData = JSON.parse(localStorage.getItem('teacherData') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('teacherToken');
        localStorage.removeItem('teacherData');

        // Prevent back button from accessing logged-in pages
        window.history.pushState(null, null, window.location.href);
        window.onpopstate = function () {
            window.history.pushState(null, null, window.location.href);
        };

        navigate('/teacher/login', { replace: true });
    };

    return (
        <nav style={{
            backgroundColor: '#fff',
            borderBottom: '1px solid #e0e0e0',
            padding: '16px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
            <div>
                <h2 style={{ margin: 0, fontSize: '20px', color: '#333' }}>
                    {teacherData.name || 'Teacher'}
                </h2>
                <p style={{ margin: '2px 0 0 0', fontSize: '13px', color: '#666' }}>
                    {teacherData.department_name || 'Department'}
                </p>
            </div>
            <button
                onClick={handleLogout}
                style={{
                    padding: '10px 24px',
                    backgroundColor: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500',
                    transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = '#d32f2f'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#f44336'}
            >
                Logout
            </button>
        </nav>
    );
}
