import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { login } from '../services/authService';
import LanguageSwitcher from '../components/LanguageSwitcher';

const LoginPage = () => {
  const { loginUser } = useAuth();
  const navigate      = useNavigate();
  const location      = useLocation();
  const { t }         = useTranslation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form,    setForm]    = useState({ email: '', password: '' });
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email)    e.email    = t('errors.emailRequired');
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = t('errors.emailInvalid');
    if (!form.password) e.password = t('errors.passwordRequired');
    return e;
  };

  const handleChange = (ev) => {
    const { name, value } = ev.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const data = await login({ email: form.email, password: form.password });
      loginUser(data.data.user, data.data.token);
      toast.success(`👋 ${t('auth.welcome')}, ${data.data.user.name}!`);
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || t('common.error');
      toast.error(msg);
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const map = {
      student: { email: 'student@edutime.edu', password: 'Password123!' },
      teacher: { email: 'teacher@edutime.edu', password: 'Password123!' },
      admin:   { email: 'admin@edutime.edu',   password: 'Password123!' },
    };
    setForm(map[role]);
    setErrors({});
    toast.success(`Demo: ${role} credentials filled`);
  };

  return (
    <div className="auth-page">
      {/* ── Left hero panel ── */}
      <div className="auth-hero" aria-hidden="true">
        <div className="auth-hero-logo">
          <div className="auth-hero-logo-icon">⏰</div>
          <span className="auth-hero-brand">EduTime</span>
        </div>

        <h1 className="auth-hero-title">
          Smart Scheduling<br />for Academia
        </h1>
        <p className="auth-hero-sub">
          Streamline office hours, consultations, and academic appointments with a single platform built for universities.
        </p>

        <div className="auth-hero-features">
          {[
            { icon: '📅', text: 'Manage availability with ease' },
            { icon: '🔔', text: 'Real-time booking notifications' },
            { icon: '🎓', text: 'Built for students & teachers' },
            { icon: '🌐', text: 'Arabic & English support' },
          ].map((f) => (
            <div className="auth-hero-feature" key={f.text}>
              <div className="auth-hero-feature-icon">{f.icon}</div>
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="auth-form-panel">
        <div className="auth-form-inner">
          {/* Top bar: lang switcher */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
            <LanguageSwitcher />
          </div>

          <div className="auth-form-header">
            <h1 className="auth-form-title">{t('auth.welcome')}</h1>
            <p className="auth-form-sub">{t('auth.welcomeSub')}</p>
          </div>

          {errors.general && (
            <div className="alert alert-error" role="alert">
              <span className="alert-icon">⚠</span>
              {errors.general}
            </div>
          )}

          <form id="login-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">{t('auth.email')}</label>
              <div className="input-wrapper">
                <span className="input-icon">✉</span>
                <input
                  id="login-email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@university.edu"
                  autoComplete="email"
                  required
                />
              </div>
              {errors.email && <p className="form-error" role="alert">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">{t('auth.password')}</label>
              <div className="input-wrapper">
                <span className="input-icon">🔑</span>
                <input
                  id="login-password"
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
              </div>
              {errors.password && <p className="form-error" role="alert">{errors.password}</p>}
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: '0.75rem' }}
            >
              {loading ? (
                <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} />{t('auth.signingIn')}</>
              ) : t('auth.signIn')}
            </button>
          </form>

          <div className="divider-text" style={{ marginTop: '1.75rem' }}>{t('auth.demoAccounts')}</div>

          <div style={{ marginBottom: '0.5rem' }}>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: '0.6rem', textAlign: 'center' }}>
              {t('auth.demoPassword')}
            </p>
            <div className="demo-pills" style={{ justifyContent: 'center' }}>
              <button id="demo-student-btn" className="demo-pill" onClick={() => fillDemo('student')}>
                🎓 Student
              </button>
              <button id="demo-teacher-btn" className="demo-pill" onClick={() => fillDemo('teacher')}>
                👩‍🏫 Teacher
              </button>
              <button id="demo-admin-btn" className="demo-pill" onClick={() => fillDemo('admin')}>
                ⚙ Admin
              </button>
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            {t('auth.noAccount')}{' '}
            <Link to="/register" id="go-register-link" style={{ fontWeight: 600 }}>
              {t('auth.createOne')} →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
