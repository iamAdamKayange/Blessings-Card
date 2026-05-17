// src/context/AuthContext.tsx

import React, { createContext, useState, useEffect, useContext } from 'react';
import { User, LoginCredentials, RegisterData, AuthContextType } from '@/types/auth';
import { loginUser, registerUser, getCurrentUser, logoutUser, isAdmin as checkIsAdmin } from '@/services/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | undefined>(undefined);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const currentUser = getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setIsAuthenticated(true);
          
          // Set session expiry (7 days from now)
          const expiry = localStorage.getItem('session_expiry');
          if (expiry) {
            setSessionExpiresAt(parseInt(expiry));
          } else {
            const newExpiry = Date.now() + 7 * 24 * 60 * 60 * 1000;
            localStorage.setItem('session_expiry', newExpiry.toString());
            setSessionExpiresAt(newExpiry);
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
      const user = await loginUser(credentials.email, credentials.password);
      if (user) {
        setUser(user);
        setIsAuthenticated(true);
        
        // Set session expiry based on remember me
        const expiryDuration = credentials.rememberMe ? 30 : 7; // 30 days or 7 days
        const expiry = Date.now() + expiryDuration * 24 * 60 * 60 * 1000;
        localStorage.setItem('session_expiry', expiry.toString());
        setSessionExpiresAt(expiry);
        
        console.log('✅ Login successful in context');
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
    logoutUser();
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('session_expiry');
    console.log('👋 User logged out');
  };

  const isAdmin = () => checkIsAdmin(user);
  
  const isSessionExpired = () => {
    if (!sessionExpiresAt) return false;
    return Date.now() > sessionExpiresAt;
  };
  
  const refreshSession = async (): Promise<boolean> => {
    if (!user) return false;
    
    const newExpiry = Date.now() + 7 * 24 * 60 * 60 * 1000;
    localStorage.setItem('session_expiry', newExpiry.toString());
    setSessionExpiresAt(newExpiry);
    return true;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        sessionExpiresAt,
        login,
        register,
        logout,
        isAdmin,
        isSessionExpired,
        refreshSession,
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