import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const ProtectedRoute: React.FC<{ children: React.ReactNode; requiredRole?: string }> = ({ children, requiredRole }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // redirect to sign in and preserve location
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  if (requiredRole) {
    // For user dashboard, only allow USER role
    if (requiredRole === 'USER' && user.role === 'ADMIN') {
      return <Navigate to="/dashboard" replace />;
    }
    if (user.role !== requiredRole) {
      // If user is authenticated but doesn't have the required role, show forbidden
      return <Navigate to="/403" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
