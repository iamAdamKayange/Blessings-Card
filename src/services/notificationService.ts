// src/services/notificationService.ts

import { Notification, NotificationType } from '@/types/notification';

const NOTIFICATIONS_KEY = 'blessings_notifications';

// Default notifications
const DEFAULT_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'Welcome to Blessings Tech!',
    message: 'Start by creating your first invitation project.',
    type: 'success',
    read: false,
    createdAt: new Date().toISOString(),
    link: '/dashboard',
  },
  {
    id: '2',
    title: 'New Feature Available',
    message: 'You can now design cards with drag and drop!',
    type: 'info',
    read: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    link: '/designer',
  },
  {
    id: '3',
    title: 'QR Code Scanner',
    message: 'Scan QR codes for quick check-in at your event.',
    type: 'success',
    read: false,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    link: '/attendance',
  },
];

// Get notifications
export const getNotifications = (): Notification[] => {
  const stored = localStorage.getItem(NOTIFICATIONS_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(DEFAULT_NOTIFICATIONS));
  return DEFAULT_NOTIFICATIONS;
};

// Save notifications
const saveNotifications = (notifications: Notification[]) => {
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
};

// Mark notification as read
export const markAsRead = (id: string): void => {
  const notifications = getNotifications();
  const updated = notifications.map(n => 
    n.id === id ? { ...n, read: true } : n
  );
  saveNotifications(updated);
};

// Mark all as read
export const markAllAsRead = (): void => {
  const notifications = getNotifications();
  const updated = notifications.map(n => ({ ...n, read: true }));
  saveNotifications(updated);
};

// Delete notification
export const deleteNotification = (id: string): void => {
  const notifications = getNotifications();
  const updated = notifications.filter(n => n.id !== id);
  saveNotifications(updated);
};

// Add notification
export const addNotification = (title: string, message: string, type: NotificationType, link?: string): void => {
  const notifications = getNotifications();
  const newNotification: Notification = {
    id: Date.now().toString(),
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
    link,
  };
  notifications.unshift(newNotification);
  saveNotifications(notifications);
};

// Get unread count
export const getUnreadCount = (): number => {
  const notifications = getNotifications();
  return notifications.filter(n => !n.read).length;
};