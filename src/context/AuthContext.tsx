// src/context/AuthContext.tsx

import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import { User, LoginCredentials, RegisterData, AuthContextType } from '@/types/auth';
import { loginUser, registerUser, getCurrentUser, logoutUser, isAdmin as checkIsAdmin } from '@/services/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Session timeout in milliseconds (5 minutes = 300000, 10 minutes = 600000)
const SESSION_TIMEOUT = 5 * 60 * 1000; // 5 minutes

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionTimeoutWarning, setSessionTimeoutWarning] = useState(false);
  
  // ✅ FIXED: Changed from NodeJS.Timeout to ReturnType<typeof setTimeout>
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warningRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear all timeouts
  const clearTimeouts = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (warningRef.current) {
      clearTimeout(warningRef.current);
      warningRef.current = null;
    }
  };

  // Reset session timeout on user activity
  const resetSessionTimeout = () => {
    if (!isAuthenticated) return;
    
    clearTimeouts();
    
    // Set warning timeout (show warning 1 minute before logout)
    warningRef.current = setTimeout(() => {
      setSessionTimeoutWarning(true);
    }, SESSION_TIMEOUT - 60 * 1000);
    
    // Set logout timeout
    timeoutRef.current = setTimeout(() => {
      console.log('⏰ Session timed out due to inactivity');
      setSessionTimeoutWarning(false);
      logout();
      alert('Your session has expired due to inactivity. Please login again.');
      window.location.href = '/';
    }, SESSION_TIMEOUT);
  };

  // Track user activity
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const activities = ['mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    
    const handleActivity = () => {
      resetSessionTimeout();
      // Hide warning if user becomes active
      if (sessionTimeoutWarning) {
        setSessionTimeoutWarning(false);
      }
    };
    
    activities.forEach(activity => {
      document.addEventListener(activity, handleActivity);
    });
    
    resetSessionTimeout();
    
    return () => {
      activities.forEach(activity => {
        document.removeEventListener(activity, handleActivity);
      });
      clearTimeouts();
    };
  }, [isAuthenticated, sessionTimeoutWarning]);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const currentUser = getCurrentUser();
        if (currentUser) {
          // Check if session expiry exists
          const sessionExpiry = localStorage.getItem('session_expiry');
          if (sessionExpiry && Date.now() > parseInt(sessionExpiry)) {
            console.log('Session expired, logging out');
            logoutUser();
            setIsAuthenticated(false);
            setUser(null);
          } else {
            setUser(currentUser);
            setIsAuthenticated(true);
          }
        }
      } catch (error) {
        console.error('Session check error:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkSession();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    setIsLoading(true);
    try {
      const user = await loginUser(credentials.email, credentials.password, credentials.rememberMe);
      if (user) {
        setUser(user);
        setIsAuthenticated(true);
        resetSessionTimeout();
        console.log('✅ Login successful');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData): Promise<boolean> => {
    setIsLoading(true);
    try {
      const newUser = await registerUser(data);
      if (newUser) {
        setUser(newUser);
        setIsAuthenticated(true);
        resetSessionTimeout();
        console.log('✅ Registration successful');
        return true;
      }
      return false;
    } catch (error) {
      console.error('❌ Registration error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    clearTimeouts();
    logoutUser();
    setUser(null);
    setIsAuthenticated(false);
    setSessionTimeoutWarning(false);
    console.log('👋 User logged out');
  };

  const isAdmin = () => checkIsAdmin(user);
  
  const isSessionExpired = (): boolean => {
    const sessionExpiry = localStorage.getItem('session_expiry');
    if (!sessionExpiry) return true;
    return Date.now() > parseInt(sessionExpiry);
  };
  
  const refreshSession = async (): Promise<boolean> => {
    if (!user) return false;
    resetSessionTimeout();
    return true;
  };

  const extendSession = (): void => {
    resetSessionTimeout();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        isAdmin,
        isSessionExpired,
        refreshSession,
        extendSession,
        sessionTimeoutWarning,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};