// src/components/TeacherLayout.js
import React from 'react';
import TeacherSidebar from './TeacherSidebar';
import TeacherNavbar from './TeacherNavbar';

export default function TeacherLayout({ children }) {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
            <TeacherSidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <TeacherNavbar />
                <main style={{ flex: 1, padding: '0' }}>
                    {children}
                </main>
            </div>
        </div>
    );
}
