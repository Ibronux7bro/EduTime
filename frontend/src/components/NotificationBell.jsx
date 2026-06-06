import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { getNotifications, markRead, markAllRead } from '../services/notificationService';
import toast from 'react-hot-toast';

const NotificationBell = () => {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [open,          setOpen]          = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await getNotifications();
      setNotifications(data.data.notifications);
      setUnreadCount(data.data.unreadCount);
    } catch { /* silently ignore */ }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markRead(id);
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch { toast.error(t('common.error')); }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toast.success(t('notifications.markAllRead'));
    } catch { toast.error(t('common.error')); }
  };

  const timeAgo = (ts) => {
    const diff = Date.now() - new Date(ts).getTime();
    const mins  = Math.floor(diff / 60000);
    if (mins < 1)   return t('notifications.justNow');
    if (mins < 60)  return t('notifications.minutesAgo', { count: mins });
    const hours = Math.floor(mins / 60);
    if (hours < 24) return t('notifications.hoursAgo', { count: hours });
    return t('notifications.daysAgo', { count: Math.floor(hours / 24) });
  };

  return (
    <div className="notif-trigger" ref={dropdownRef}>
      <button
        id="notification-bell-btn"
        className="notif-btn"
        onClick={() => setOpen((o) => !o)}
        aria-label={`${t('notifications.title')} (${unreadCount} ${t('notifications.unread')})`}
        aria-expanded={open}
      >
        🔔
        {unreadCount > 0 && (
          <span className="notif-badge" aria-live="polite">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="notif-panel"
          role="dialog"
          aria-label={t('notifications.title')}
        >
          <div className="notif-panel-header">
            <span className="notif-panel-title">{t('notifications.title')}</span>
            {unreadCount > 0 && (
              <button
                id="mark-all-read-btn"
                className="btn btn-ghost btn-sm"
                onClick={handleMarkAllRead}
                style={{ color: 'var(--indigo-400)', fontSize: 'var(--text-xs)' }}
              >
                {t('notifications.markAllRead')}
              </button>
            )}
          </div>

          <div className="notif-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">
                <div className="notif-empty-icon">🔕</div>
                <div className="notif-empty-title">{t('notifications.empty')}</div>
                <div className="notif-empty-sub">{t('notifications.emptySub')}</div>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`notif-item ${!n.is_read ? 'unread' : ''}`}
                  onClick={() => !n.is_read && handleMarkRead(n.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && !n.is_read && handleMarkRead(n.id)}
                >
                  <p className="notif-item-msg">{n.message}</p>
                  <span className="notif-item-time">{timeAgo(n.created_at)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
