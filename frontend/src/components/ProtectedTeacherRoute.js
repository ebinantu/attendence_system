// src/components/ProtectedTeacherRoute.js
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedTeacherRoute({ children }) {
    const location = useLocation();
    const isAuthenticated = !!localStorage.getItem('teacherToken');

    useEffect(() => {
        // Prevent back navigation to protected pages after logout
        const handlePopState = () => {
            if (!localStorage.getItem('teacherToken')) {
                window.history.pushState(null, null, '/teacher/login');
                window.location.replace('/teacher/login');
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    if (!isAuthenticated) {
        // Redirect to teacher login if not authenticated
        return <Navigate to="/teacher/login" state={{ from: location }} replace />;
    }

    return children;
}
