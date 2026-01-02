// src/components/ProtectedRoute.js
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
    const location = useLocation();
    const isAuthenticated = !!localStorage.getItem('adminToken');

    useEffect(() => {
        // Prevent back navigation to protected pages after logout
        const handlePopState = () => {
            if (!localStorage.getItem('adminToken')) {
                window.history.pushState(null, null, '/admin/login');
                window.location.replace('/admin/login');
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    if (!isAuthenticated) {
        // Redirect to admin login if not authenticated
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    return children;
}
