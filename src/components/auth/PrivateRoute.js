import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const PrivateRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <LoadingSpinner size="large" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user has required role
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate dashboard based on role
    const redirectPath = user.role === 'admin' ? '/admin' : '/student';
    
    // If already on that path, show access denied message
    if (location.pathname.startsWith(redirectPath)) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          height: '60vh',
          textAlign: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#ffebee',
            padding: '40px',
            borderRadius: '12px',
            maxWidth: '500px',
            width: '100%'
          }}>
            <i className="fas fa-ban" style={{
              fontSize: '3rem',
              color: '#f44336',
              marginBottom: '20px'
            }}></i>
            <h2 style={{ color: '#c62828', marginBottom: '15px' }}>
              Access Denied
            </h2>
            <p style={{ color: '#666', marginBottom: '25px' }}>
              You don't have permission to access this page. This area is restricted to {allowedRoles.join(' or ')} users only.
            </p>
            <button
              onClick={() => window.location.href = redirectPath}
              style={{
                padding: '12px 24px',
                background: '#1976d2',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                cursor: 'pointer',
                fontWeight: '500'
              }}
            >
              Go to {user.role === 'admin' ? 'Admin' : 'Student'} Dashboard
            </button>
          </div>
        </div>
      );
    }
    
    return <Navigate to={redirectPath} replace />;
  }

  // Render children if authenticated and authorized
  return children;
};

export default PrivateRoute;