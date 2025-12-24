// src/hooks/useAdminAuth.js
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export const useAdminAuth = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('adminToken');
            if (!token) {
                navigate('/admin/login', { replace: true });
                return false;
            }
            return true;
        };

        checkAuth();

        // Check on popstate (back/forward button)
        const handlePopState = () => {
            checkAuth();
        };

        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }, [navigate]);
};
