import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useAuth from '../hooks/useAuth';
import NotificationBell from './NotificationBell';
import LanguageSwitcher from './LanguageSwitcher';

const Navbar = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  const roleBadgeClass = { student: 'badge-student', teacher: 'badge-teacher', admin: 'badge-admin' }[user?.role] || '';

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      {/* Brand */}
      <NavLink to="/dashboard" className="navbar-brand" aria-label="EduTime home">
        <div className="navbar-brand-logo" aria-hidden="true">⏰</div>
        <span className="navbar-brand-text">EduTime</span>
      </NavLink>

      {/* Nav links */}
      <ul className="navbar-nav" role="menubar">
        <li role="none">
          <NavLink
            to="/dashboard"
            role="menuitem"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">⊞</span>
            {t('nav.dashboard')}
          </NavLink>
        </li>
        <li role="none">
          <NavLink
            to="/schedules"
            role="menuitem"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">📅</span>
            {user?.role === 'teacher' ? t('nav.mySlots') : t('nav.availableSlots')}
          </NavLink>
        </li>
        <li role="none">
          <NavLink
            to="/bookings"
            role="menuitem"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span aria-hidden="true">📋</span>
            {user?.role === 'teacher' ? t('nav.studentBookings') : t('nav.myBookings')}
          </NavLink>
        </li>
      </ul>

      {/* Right actions */}
      <div className="navbar-actions">
        <LanguageSwitcher />
        <NotificationBell />

        {/* User chip */}
        <div className="user-chip" aria-label={`Logged in as ${user?.name}`}>
          <div className="user-avatar" aria-hidden="true">{initials}</div>
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className={`badge ${roleBadgeClass}`} style={{ fontSize: '0.6rem', padding: '0.1rem 0.45rem', marginTop: '1px' }}>
              {user?.role}
            </span>
          </div>
        </div>

        <button
          id="logout-btn"
          className="btn btn-secondary btn-sm"
          onClick={handleLogout}
          aria-label={t('nav.signOut')}
        >
          {t('nav.signOut')}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
