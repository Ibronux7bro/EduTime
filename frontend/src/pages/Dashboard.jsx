import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useAuth from '../hooks/useAuth';
import { getSchedules }     from '../services/scheduleService';
import { getBookings }      from '../services/bookingService';
import { getNotifications } from '../services/notificationService';

// ──────────────────────────────────────────────────────────────
// Stat card
// ──────────────────────────────────────────────────────────────
const StatCard = ({ icon, value, label, color }) => (
  <div className="stat-card" style={{ borderTop: `2px solid ${color}` }}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
  </div>
);

// ──────────────────────────────────────────────────────────────
// Dashboard
// ──────────────────────────────────────────────────────────────
const Dashboard = () => {
  const { user }  = useAuth();
  const { t }     = useTranslation();

  const [schedules,     setSchedules]     = useState([]);
  const [bookings,      setBookings]      = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [schedRes, bookRes, notifRes] = await Promise.all([
          getSchedules(),
          getBookings(),
          getNotifications(),
        ]);
        setSchedules(schedRes.data.schedules     || []);
        setBookings(bookRes.data.bookings         || []);
        setNotifications(notifRes.data.notifications || []);
      } catch (e) {
        console.error('Dashboard load error:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="spinner-page">
        <div className="spinner" />
        <span>{t('common.loading')}</span>
      </div>
    );
  }

  const unread = notifications.filter((n) => !n.is_read).length;
  const confirmed  = bookings.filter((b) => b.status === 'confirmed').length;
  const pending    = bookings.filter((b) => b.status === 'pending').length;
  const cancelled  = bookings.filter((b) => b.status === 'cancelled').length;
  const availSlots = schedules.filter((s) => s.is_available).length;
  const recentBook = bookings.slice(0, 5);
  const recentNote = notifications.slice(0, 5);

  const studentStats = [
    { icon: '✅', value: confirmed,  label: t('dashboard.confirmedBookings'), color: 'var(--color-success)' },
    { icon: '⏳', value: pending,    label: t('dashboard.pendingBookings'),   color: 'var(--color-warning)' },
    { icon: '❌', value: cancelled,  label: t('dashboard.cancelledBookings'), color: 'var(--color-danger)'  },
    { icon: '📅', value: availSlots, label: t('dashboard.availableSlots'),    color: 'var(--color-info)'    },
    { icon: '🔔', value: unread,     label: t('dashboard.notifications'),     color: 'var(--color-primary-light)' },
  ];

  const teacherStats = [
    { icon: '📅', value: schedules.length, label: t('dashboard.totalSlots'),    color: 'var(--color-primary-light)' },
    { icon: '✅', value: availSlots,        label: t('dashboard.availableSlots'),color: 'var(--color-success)' },
    { icon: '👤', value: confirmed,          label: t('dashboard.bookedSlots'),  color: 'var(--color-info)'    },
    { icon: '❌', value: cancelled,          label: t('dashboard.cancelledBookings'), color: 'var(--color-danger)' },
    { icon: '🔔', value: unread,             label: t('dashboard.notifications'), color: 'var(--color-warning)' },
  ];

  const adminStats = [
    { icon: '📅', value: schedules.length, label: t('dashboard.totalSchedules'), color: 'var(--color-primary-light)' },
    { icon: '📋', value: bookings.length,  label: t('dashboard.totalBookings'),  color: 'var(--color-info)'    },
    { icon: '✅', value: availSlots,        label: t('dashboard.availableSlots'),color: 'var(--color-success)' },
    { icon: '🔔', value: unread,            label: t('dashboard.notifications'),  color: 'var(--color-warning)' },
  ];

  const stats = user.role === 'student' ? studentStats
              : user.role === 'teacher' ? teacherStats
              : adminStats;

  const statusDot = (status) => `activity-dot ${status}`;

  return (
    <div className="container">
      {/* ── Page header ── */}
      <div className="page-header">
        <div className="page-heading">
          <h1 className="page-title">
            {t('dashboard.welcome')},{' '}
            <span className="gradient-text">{user.name}</span> 👋
          </h1>
          <p className="page-subtitle">{t('dashboard.subtitle')}</p>
        </div>
        {user.role === 'student' && (
          <Link to="/schedules" id="find-slots-btn" className="btn btn-primary btn-lg">
            📅 {t('dashboard.findSlots')}
          </Link>
        )}
        {user.role === 'teacher' && (
          <Link to="/schedules" id="manage-slots-btn" className="btn btn-primary btn-lg">
            ➕ {t('dashboard.manageSlots')}
          </Link>
        )}
      </div>

      {/* ── Stats grid ── */}
      <div className="stats-grid">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* ── Two-column lower section ── */}
      <div className="two-col">
        {/* Recent bookings */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                {user.role === 'student' ? t('dashboard.recentBookings') : t('dashboard.recentBookings')}
              </h2>
            </div>
            <Link to="/bookings" className="btn btn-ghost btn-sm" style={{ color: 'var(--indigo-400)' }}>
              {t('dashboard.viewAll')} →
            </Link>
          </div>

          {recentBook.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <div className="empty-icon">📭</div>
              <p className="empty-title" style={{ fontSize: 'var(--text-base)' }}>{t('dashboard.noBookings')}</p>
              <p className="empty-sub">{t('dashboard.noBookingsSub')}</p>
            </div>
          ) : (
            <div>
              {recentBook.map((b) => (
                <div key={b.id} className="activity-item">
                  <div className={statusDot(b.status)} />
                  <div className="activity-body">
                    <p className="activity-name">{b.title}</p>
                    <p className="activity-meta">
                      {new Date(b.date).toLocaleDateString()} · {b.time_slot}
                      {user.role === 'teacher' && ` · ${b.student_name}`}
                      {user.role === 'student' && ` · ${b.teacher_name}`}
                    </p>
                  </div>
                  <span className={`badge badge-${b.status}`}>{b.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent notifications */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">{t('dashboard.recentNotifications')}</h2>
            </div>
            {unread > 0 && (
              <span className="badge badge-info">{unread} {t('dashboard.unreadBadge')}</span>
            )}
          </div>

          {recentNote.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <div className="empty-icon">🔕</div>
              <p className="empty-title" style={{ fontSize: 'var(--text-base)' }}>{t('dashboard.noNotifications')}</p>
              <p className="empty-sub">{t('dashboard.noNotificationsSub')}</p>
            </div>
          ) : (
            <div>
              {recentNote.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '0.8rem 0',
                    borderBottom: '1px solid var(--border-subtle)',
                    display: 'flex',
                    gap: '0.75rem',
                    alignItems: 'flex-start',
                  }}
                >
                  <div style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    background: n.is_read ? 'var(--text-disabled)' : 'var(--color-primary-light)',
                    boxShadow: n.is_read ? 'none' : '0 0 6px var(--color-primary-glow)',
                    flexShrink: 0, marginTop: '0.45rem',
                  }} />
                  <div>
                    <p style={{ fontSize: 'var(--text-sm)', color: n.is_read ? 'var(--text-muted)' : 'var(--text-primary)', fontWeight: n.is_read ? 400 : 500 }}>
                      {n.message}
                    </p>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {new Date(n.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
