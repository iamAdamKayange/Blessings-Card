// src/components/ProtectedRoute.tsx

import React from 'react';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  adminOnly?: boolean;
  redirectTo?: string;
  onUnauthorized?: () => void;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  adminOnly = false,
  onUnauthorized
}) => {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Not authenticated - call onUnauthorized or redirect
  if (!isAuthenticated) {
    console.log('🔒 Not authenticated');
    if (onUnauthorized) {
      onUnauthorized();
    }
    return null;
  }

  // Admin only page but user is not admin
  if (adminOnly && !isAdmin()) {
    console.log('🔒 Admin only page, user is not admin');
    if (onUnauthorized) {
      onUnauthorized();
    }
    return null;
  }

  // Authenticated and authorized - show content
  return <>{children}</>;
};