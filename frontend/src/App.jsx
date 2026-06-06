import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute   from './components/ProtectedRoute';
import Navbar           from './components/Navbar';

import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard    from './pages/Dashboard';
import SchedulePage from './pages/SchedulePage';
import BookingPage  from './pages/BookingPage';

// ── Apply RTL / LTR and correct font on initial load ──
const I18nHtmlSync = () => {
  const { i18n } = useTranslation();
  useEffect(() => {
    const lang = i18n.language;
    const isAr = lang === 'ar';
    document.documentElement.setAttribute('dir',  isAr ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
    document.body.style.fontFamily = isAr
      ? "'Cairo', sans-serif"
      : "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
  }, [i18n.language]);
  return null;
};

// Authenticated shell with sticky navbar
const Shell = ({ children }) => (
  <div className="page-wrapper">
    <Navbar />
    <main className="main-content">{children}</main>
  </div>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <I18nHtmlSync />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--bg-surface)',
            color:      'var(--text-primary)',
            border:     '1px solid var(--border-default)',
            borderRadius: '14px',
            fontSize:   'var(--text-sm)',
            boxShadow:  'var(--shadow-lg)',
            fontFamily: 'inherit',
          },
          success: {
            iconTheme: { primary: 'var(--color-success)', secondary: 'var(--bg-page)' },
          },
          error: {
            iconTheme: { primary: 'var(--color-danger)', secondary: 'var(--bg-page)' },
          },
        }}
      />

      <Routes>
        {/* Public */}
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Shell><Dashboard /></Shell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/schedules"
          element={
            <ProtectedRoute>
              <Shell><SchedulePage /></Shell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <Shell><BookingPage /></Shell>
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="/"  element={<Navigate to="/dashboard" replace />} />
        <Route path="*"  element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
