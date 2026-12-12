import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import BrandedLoading from './BrandedLoading';

const ProtectedRoute = ({ children, loginPath = '/login' }) => {
  const { user, token, ready } = useAuth();
  if (ready === false) return <BrandedLoading/>;

  if (!token || !user) {
    return <Navigate to={loginPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
