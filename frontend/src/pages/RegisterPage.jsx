import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { register } from '../services/authService';
import LanguageSwitcher from '../components/LanguageSwitcher';

const RegisterPage = () => {
  const { loginUser } = useAuth();
  const navigate      = useNavigate();
  const { t }         = useTranslation();

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: '', role: 'student',
  });
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name.trim())      e.name     = t('errors.nameRequired');
    else if (form.name.trim().length < 2) e.name = t('errors.nameMin');
    if (!form.email)            e.email    = t('errors.emailRequired');
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = t('errors.emailInvalid');
    if (!form.password)         e.password = t('errors.passwordRequired');
    else if (form.password.length < 8)         e.password = t('errors.passwordMin');
    else if (!/[A-Z]/.test(form.password))     e.password = t('errors.passwordUppercase');
    else if (!/[0-9]/.test(form.password))     e.password = t('errors.passwordNumber');
    if (!form.confirm)          e.confirm  = t('errors.confirmRequired');
    else if (form.confirm !== form.password)   e.confirm  = t('errors.confirmMatch');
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
      const data = await register({ name: form.name.trim(), email: form.email, password: form.password, role: form.role });
      loginUser(data.data.user, data.data.token);
      toast.success('🎉 ' + t('auth.register') + ' — ' + t('auth.welcome'));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || t('common.error');
      toast.error(msg);
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Left hero */}
      <div className="auth-hero" aria-hidden="true">
        <div className="auth-hero-logo">
          <div className="auth-hero-logo-icon">⏰</div>
          <span className="auth-hero-brand">EduTime</span>
        </div>
        <h1 className="auth-hero-title">{t('auth.joinEduTime')}</h1>
        <p className="auth-hero-sub">{t('auth.joinSub')}</p>
        <div className="auth-hero-features">
          {[
            { icon: '⚡', text: 'Get started in under 2 minutes' },
            { icon: '🔒', text: 'Secure JWT authentication' },
            { icon: '📱', text: 'Works on all devices' },
            { icon: '🌐', text: 'Arabic & English support' },
          ].map((f) => (
            <div className="auth-hero-feature" key={f.text}>
              <div className="auth-hero-feature-icon">{f.icon}</div>
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right form */}
      <div className="auth-form-panel">
        <div className="auth-form-inner">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
            <LanguageSwitcher />
          </div>

          <div className="auth-form-header">
            <h1 className="auth-form-title">{t('auth.createAccount')}</h1>
            <p className="auth-form-sub">{t('auth.joinSub')}</p>
          </div>

          {errors.general && (
            <div className="alert alert-error" role="alert">
              <span className="alert-icon">⚠</span>
              {errors.general}
            </div>
          )}

          <form id="register-form" onSubmit={handleSubmit} noValidate>
            {/* Role selector */}
            <div className="form-group">
              <label className="form-label">{t('auth.iAm')}</label>
              <div className="role-cards">
                {[
                  { value: 'student', icon: '🎓', label: t('auth.student'), sub: 'Book sessions' },
                  { value: 'teacher', icon: '👩‍🏫', label: t('auth.teacher'), sub: 'Manage availability' },
                ].map((r) => (
                  <button
                    type="button"
                    key={r.value}
                    id={`role-${r.value}`}
                    className={`role-card ${form.role === r.value ? 'selected' : ''}`}
                    onClick={() => setForm((p) => ({ ...p, role: r.value }))}
                    aria-pressed={form.role === r.value}
                  >
                    <span className="role-card-icon">{r.icon}</span>
                    <span className="role-card-label">{r.label}</span>
                    <span className="role-card-sub">{r.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">{t('auth.fullName')}</label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  id="reg-name"
                  className={`form-input ${errors.name ? 'error' : ''}`}
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Dr. Jane Smith"
                  autoComplete="name"
                />
              </div>
              {errors.name && <p className="form-error" role="alert">{errors.name}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">{t('auth.email')}</label>
              <div className="input-wrapper">
                <span className="input-icon">✉</span>
                <input
                  id="reg-email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@university.edu"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="form-error" role="alert">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">{t('auth.password')}</label>
              <div className="input-wrapper">
                <span className="input-icon">🔑</span>
                <input
                  id="reg-password"
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  autoComplete="new-password"
                />
              </div>
              {errors.password && <p className="form-error" role="alert">{errors.password}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">{t('auth.confirmPassword')}</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  id="reg-confirm"
                  className={`form-input ${errors.confirm ? 'error' : ''}`}
                  type="password"
                  name="confirm"
                  value={form.confirm}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                />
              </div>
              {errors.confirm && <p className="form-error" role="alert">{errors.confirm}</p>}
            </div>

            <button
              id="register-submit-btn"
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: '0.5rem' }}
            >
              {loading ? (
                <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} />{t('auth.registering')}</>
              ) : t('auth.createAccount')}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            {t('auth.alreadyAccount')}{' '}
            <Link to="/login" id="go-login-link" style={{ fontWeight: 600 }}>
              {t('auth.signInLink')} →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
