import api from './api';

/**
 * Get notifications for the current user.
 * Returns { notifications, unreadCount }
 */
export const getNotifications = async () => {
  const response = await api.get('/notifications');
  return response.data;
};

/**
 * Mark a single notification as read.
 */
export const markRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

/**
 * Mark all notifications as read.
 */
export const markAllRead = async () => {
  const response = await api.patch('/notifications/read-all');
  return response.data;
};
