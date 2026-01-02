// src/components/ProtectedStudentRoute.js
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedStudentRoute({ children }) {
    const location = useLocation();
    const isAuthenticated = !!localStorage.getItem('studentToken');

    useEffect(() => {
        // Prevent back navigation to protected pages after logout
        const handlePopState = () => {
            if (!localStorage.getItem('studentToken')) {
                window.history.pushState(null, null, '/student/login');
                window.location.replace('/student/login');
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    if (!isAuthenticated) {
        // Redirect to student login if not authenticated
        return <Navigate to="/student/login" state={{ from: location }} replace />;
    }

    return children;
}
