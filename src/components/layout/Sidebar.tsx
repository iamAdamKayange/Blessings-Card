// src/components/layout/Sidebar.tsx

import React, { useEffect } from 'react';
import { 
  LayoutDashboard, 
  Palette, 
  Users, 
  Send, 
  QrCode, 
  BarChart3,
  Settings as SettingsIcon,
  ChevronLeft
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

interface SidebarProps {
  isOpen: boolean;
  currentPage: string;
  onNavigate: (page: string) => void;
  onToggle: () => void;  // ✅ ADD THIS LINE
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, currentPage, onNavigate, onToggle }) => {
  const handleNavigate = (page: string) => {
    onNavigate(page);
    // Close sidebar on mobile after navigation
    if (window.innerWidth < 1024) {
      onToggle();
    }
  };

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const sidebar = document.getElementById('sidebar');
      const target = e.target as HTMLElement;
      if (isOpen && sidebar && !sidebar.contains(target) && window.innerWidth < 1024) {
        onToggle();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onToggle]);

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, path: '/' },
    { id: 'designer', label: 'Card Designer', icon: <Palette className="w-5 h-5" />, path: '/designer' },
    { id: 'guests', label: 'Guests', icon: <Users className="w-5 h-5" />, path: '/guests' },
    { id: 'invitations', label: 'Invitations', icon: <Send className="w-5 h-5" />, path: '/invitations' },
    { id: 'attendance', label: 'Attendance', icon: <QrCode className="w-5 h-5" />, path: '/attendance' },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-5 h-5" />, path: '/reports' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && window.innerWidth < 1024 && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <aside 
        id="sidebar"
        className={`
          fixed lg:fixed top-0 left-0 h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 z-50 transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          w-64
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo section with close button */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="bg-gradient-to-r from-primary-600 to-primary-700 p-2 rounded-lg">
                  <Palette className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-gray-800 dark:text-white text-lg">
                  Blessings Tech
                </span>
              </div>
              {/* Close button inside sidebar */}
              <button
                onClick={onToggle}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                title="Close menu"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200
                  ${currentPage === item.id 
                    ? 'bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 text-primary-700 dark:text-primary-400' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }
                `}
              >
                {item.icon}
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            ))}
          </nav>
          
          {/* Footer */}
          <div className="p-3 border-t border-gray-200 dark:border-gray-700 mt-auto">
            <button className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
              <SettingsIcon className="w-5 h-5" />
              <span className="font-medium text-sm">Settings</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};