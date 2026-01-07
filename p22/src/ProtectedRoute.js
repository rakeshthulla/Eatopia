import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const [isChecking, setIsChecking] = useState(true);
  const location = useLocation();

  useEffect(() => {
    // Small delay to allow query params to be processed
    const timer = setTimeout(() => {
      setIsChecking(false);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  if (isChecking) {
    // Show nothing while checking (or you could show a loading spinner)
    return null;
  }

  const authToken = localStorage.getItem('authToken');
  const userId = localStorage.getItem('userId');

  // Check if token/userId are in URL query params (for Google OAuth redirect)
  const queryParams = new URLSearchParams(location.search);
  const tokenInUrl = queryParams.get('token');
  const userIdInUrl = queryParams.get('userId');

  // If no token/userId in localStorage or URL, redirect to login
  if ((!authToken || !userId) && (!tokenInUrl || !userIdInUrl)) {
    return <Navigate to="/Login" replace />;
  }

  // If authenticated, render the children components
  return children;
};

export default ProtectedRoute;
