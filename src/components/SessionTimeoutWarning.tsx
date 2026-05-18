// src/components/SessionTimeoutWarning.tsx

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { AlertCircle, RefreshCw, LogOut } from 'lucide-react';

export const SessionTimeoutWarning: React.FC = () => {
  const { sessionTimeoutWarning, extendSession, logout } = useAuth();
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (sessionTimeoutWarning) {
      setCountdown(60);
      const interval = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [sessionTimeoutWarning]);

  if (!sessionTimeoutWarning) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
        <div className="text-center">
          <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-yellow-600 dark:text-yellow-500" />
          </div>
          
          <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
            Session Expiring Soon
          </h3>
          
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Your session will expire in <strong className="text-yellow-600">{countdown}</strong> seconds due to inactivity.
          </p>
          
          <div className="flex gap-3">
            <button
              onClick={extendSession}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Stay Logged In
            </button>
            <button
              onClick={logout}
              className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};