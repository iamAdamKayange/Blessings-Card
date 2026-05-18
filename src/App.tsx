// src/App.tsx

import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Footer } from '@/components/layout/Footer';
import { Dashboard } from '@/pages/Dashboard';
import { Designer } from '@/pages/Designer';
import { Attendance } from '@/pages/Attendance';
import { Reports } from '@/pages/Reports';
import { Guests } from '@/pages/Guests';
import { Invitations } from '@/pages/Invitations';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';
import { Landing } from '@/pages/Landing';
import { Project } from '@/types/project';
import { useDatabase } from '@/hooks/useDatabase';
import { useAuth } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { SessionTimeoutWarning } from '@/components/SessionTimeoutWarning';
import { Shield, AlertTriangle } from 'lucide-react';

// Inner app component (protected content - only visible when logged in)
function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const { isInitialized, error } = useDatabase();
  const { isSessionExpired, refreshSession, logout } = useAuth();
  const [forceShow, setForceShow] = useState(false);
  const [sessionWarning, setSessionWarning] = useState(false);

  // Check session expiry periodically
  useEffect(() => {
    const checkSession = setInterval(() => {
      if (isSessionExpired && isSessionExpired()) {
        setSessionWarning(true);
      }
    }, 60000); // Check every minute
    
    return () => clearInterval(checkSession);
  }, [isSessionExpired]);

  // Handle session refresh
  const handleRefreshSession = async () => {
    if (refreshSession) {
      await refreshSession();
      setSessionWarning(false);
    }
  };

  // Force show UI after 3 seconds regardless of init state
  useEffect(() => {
    const timer = setTimeout(() => {
      console.log('⏰ Force showing UI after timeout');
      setForceShow(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    localStorage.setItem('lastProjectId', project.id);
    setCurrentPage('designer');
  };

  const handleUpdateProject = (updatedProject: Project) => {
    setSelectedProject(updatedProject);
  };

  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const renderPage = () => {
    // Show loading only if not initialized AND not forced AND no error
    if (!isInitialized && !forceShow && !error) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Initializing app...</p>
            <p className="text-xs text-gray-400 mt-2">Please wait</p>
          </div>
        </div>
      );
    }

    // If error and still not initialized
    if (error && !isInitialized) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center max-w-md mx-auto p-6">
            <div className="bg-red-50 rounded-full p-4 mx-auto mb-4 w-16 h-16 flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-semibold text-red-800 mb-2">Connection Error</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 py-2 bg-primary-600 text-white rounded-lg"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    // Session expiry warning (old style)
    if (sessionWarning) {
      return (
        <div className="flex items-center justify-center h-screen">
          <div className="text-center max-w-md mx-auto p-6 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl">
            <Shield className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-300 mb-2">Session Expiring Soon</h3>
            <p className="text-yellow-600 dark:text-yellow-400 mb-4">Your session will expire soon. Please refresh to continue.</p>
            <div className="flex gap-3 justify-center">
              <button 
                onClick={handleRefreshSession} 
                className="px-4 py-2 bg-primary-600 text-white rounded-lg"
              >
                Refresh Session
              </button>
              <button 
                onClick={logout} 
                className="px-4 py-2 bg-gray-600 text-white rounded-lg"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      );
    }

    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onSelectProject={handleSelectProject} />;
      case 'designer':
        if (!selectedProject) {
          return (
            <div className="p-4 md:p-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 md:p-8 text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">📋</span>
                </div>
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Project Selected</h3>
                <p className="text-yellow-600 mb-4">Please select a project from the dashboard first</p>
                <button onClick={() => setCurrentPage('dashboard')} className="px-4 py-2 bg-primary-600 text-white rounded-lg">
                  Go to Dashboard
                </button>
              </div>
            </div>
          );
        }
        return <Designer project={selectedProject} onUpdate={handleUpdateProject} />;
      case 'guests':
        if (!selectedProject) {
          return (
            <div className="p-4 md:p-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 md:p-8 text-center">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Project Selected</h3>
                <p className="text-yellow-600 mb-4">Please select a project first</p>
                <button onClick={() => setCurrentPage('dashboard')} className="px-4 py-2 bg-primary-600 text-white rounded-lg">
                  Go to Dashboard
                </button>
              </div>
            </div>
          );
        }
        return <Guests project={selectedProject} onUpdate={handleUpdateProject} />;
      case 'invitations':
        if (!selectedProject) {
          return (
            <div className="p-4 md:p-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 md:p-8 text-center">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Project Selected</h3>
                <p className="text-yellow-600 mb-4">Please select a project first</p>
                <button onClick={() => setCurrentPage('dashboard')} className="px-4 py-2 bg-primary-600 text-white rounded-lg">
                  Go to Dashboard
                </button>
              </div>
            </div>
          );
        }
        return <Invitations project={selectedProject} onUpdate={handleUpdateProject} />;
      case 'attendance':
        if (!selectedProject) {
          return (
            <div className="p-4 md:p-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 md:p-8 text-center">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Project Selected</h3>
                <p className="text-yellow-600 mb-4">Please select a project first</p>
                <button onClick={() => setCurrentPage('dashboard')} className="px-4 py-2 bg-primary-600 text-white rounded-lg">
                  Go to Dashboard
                </button>
              </div>
            </div>
          );
        }
        return <Attendance project={selectedProject} onUpdate={handleUpdateProject} />;
      case 'reports':
        if (!selectedProject) {
          return (
            <div className="p-4 md:p-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 md:p-8 text-center">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Project Selected</h3>
                <p className="text-yellow-600 mb-4">Please select a project first</p>
                <button onClick={() => setCurrentPage('dashboard')} className="px-4 py-2 bg-primary-600 text-white rounded-lg">
                  Go to Dashboard
                </button>
              </div>
            </div>
          );
        }
        return (
          <ProtectedRoute adminOnly={true} onUnauthorized={() => setCurrentPage('dashboard')}>
            <Reports project={selectedProject} onUpdate={handleUpdateProject} />
          </ProtectedRoute>
        );
      default:
        return <Dashboard onSelectProject={handleSelectProject} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      <Header sidebarOpen={sidebarOpen} setSidebarOpen={handleToggleSidebar} projectName={selectedProject?.name} />
      <div className="flex flex-1 relative">
        <Sidebar isOpen={sidebarOpen} currentPage={currentPage} onNavigate={(page) => {
            setCurrentPage(page);
            if (window.innerWidth < 1024) setSidebarOpen(false);
          }} onToggle={handleToggleSidebar} />
        <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-0'} pb-16 lg:pb-0`}>
          {renderPage()}
        </main>
      </div>
      <Footer />
      
      {/* Session Timeout Warning Modal */}
      <SessionTimeoutWarning />
    </div>
  );
}

// MAIN APP - First check if user is logged in
function App() {
  const { isAuthenticated, isLoading } = useAuth();
  const [showAuth, setShowAuth] = useState<'landing' | 'login' | 'register'>('landing');
  const [forceShow, setForceShow] = useState(false);

  // Force show UI after 3 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      console.log('⏰ Force showing auth UI');
      setForceShow(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Show loading spinner with timeout
  if (isLoading && !forceShow) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
          <p className="text-xs text-gray-400 mt-2">Please wait</p>
        </div>
      </div>
    );
  }

  // IF USER IS LOGGED IN, SHOW MAIN APP
  if (isAuthenticated) {
    return <AppContent />;
  }

  // IF USER IS NOT LOGGED IN, SHOW LANDING PAGE FIRST
  if (showAuth === 'landing') {
    return (
      <Landing 
        onGetStarted={() => setShowAuth('register')}
        onLogin={() => setShowAuth('login')}
      />
    );
  }

  if (showAuth === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <Login onSwitchToRegister={() => setShowAuth('register')} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Register onSwitchToLogin={() => setShowAuth('login')} />
    </div>
  );
}

export default App;