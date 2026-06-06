import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { getSchedules, createSchedule, deleteSchedule } from '../services/scheduleService';
import { bookSlot } from '../services/bookingService';

// ──────────────────────────────────────────────────────────────
// Create Slot Modal
// ──────────────────────────────────────────────────────────────
const CreateSlotModal = ({ onClose, onCreated }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState({ title: 'Office Hours', date: '', time_slot: '', location: '' });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.date)      e.date      = t('errors.dateRequired');
    if (!form.time_slot) e.time_slot = t('errors.timeSlotRequired');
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
      const data = await createSchedule(form);
      toast.success('✅ Schedule slot created!');
      onCreated(data.data.schedule);
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const timeSlots = [
    '08:00 - 09:00','09:00 - 10:00','10:00 - 11:00','11:00 - 12:00',
    '12:00 - 13:00','13:00 - 14:00','14:00 - 15:00','15:00 - 16:00',
    '16:00 - 17:00','17:00 - 18:00',
  ];

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title" id="modal-title">➕ {t('schedule.createSlot')}</h2>
          <p className="modal-sub">{t('schedule.createSlotSub')}</p>
        </div>

        <form id="create-schedule-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="cs-title">{t('schedule.sessionTitle')}</label>
            <input id="cs-title" className="form-input" name="title" value={form.title} onChange={handleChange} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="cs-date">{t('schedule.date')} *</label>
              <input
                id="cs-date"
                className={`form-input ${errors.date ? 'error' : ''}`}
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
              />
              {errors.date && <p className="form-error">{errors.date}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="cs-time-slot">{t('schedule.timeSlot')} *</label>
              <select
                id="cs-time-slot"
                className={`form-select ${errors.time_slot ? 'error' : ''}`}
                name="time_slot"
                value={form.time_slot}
                onChange={handleChange}
              >
                <option value="">Select…</option>
                {timeSlots.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.time_slot && <p className="form-error">{errors.time_slot}</p>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="cs-location">{t('schedule.location')}</label>
            <input
              id="cs-location"
              className="form-input"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder={t('schedule.locationPlaceholder')}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('common.cancel')}
            </button>
            <button id="create-schedule-submit-btn" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> {t('schedule.creating')}</>
              ) : t('schedule.createSlot')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────────────────────
// Slot Card
// ──────────────────────────────────────────────────────────────
const SlotCard = ({ slot, isTeacher, isStudent, onDelete, onBook }) => {
  const { t } = useTranslation();

  return (
    <div className={`slot-card ${slot.is_available ? 'available' : 'booked'} card-interactive`}>
      <div className="slot-card-header">
        <h3 className="slot-title">{slot.title}</h3>
        <span className={`badge ${slot.is_available ? 'badge-available' : 'badge-booked'}`}>
          {slot.is_available ? t('schedule.available') : t('schedule.booked')}
        </span>
      </div>

      <div className="slot-meta">
        <div className="slot-meta-item">
          <span className="slot-meta-icon">📆</span>
          {new Date(slot.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
        </div>
        <div className="slot-meta-item">
          <span className="slot-meta-icon">🕐</span>
          {slot.time_slot}
        </div>
        {slot.location && (
          <div className="slot-meta-item">
            <span className="slot-meta-icon">📍</span>
            {slot.location}
          </div>
        )}
        {!isTeacher && (
          <div className="slot-meta-item">
            <span className="slot-meta-icon">👤</span>
            {slot.teacher_name}
          </div>
        )}
      </div>

      {isStudent && slot.is_available && (
        <button
          id={`book-slot-${slot.id}`}
          className="btn btn-primary btn-full btn-sm"
          onClick={() => onBook(slot)}
        >
          {t('schedule.bookSlot')} →
        </button>
      )}

      {isTeacher && (
        <button
          id={`delete-slot-${slot.id}`}
          className={`btn btn-full btn-sm ${slot.is_available ? 'btn-danger' : 'btn-secondary'}`}
          onClick={() => onDelete(slot.id)}
          disabled={!slot.is_available}
          title={!slot.is_available ? t('schedule.cannotDelete') : ''}
        >
          {slot.is_available ? `🗑 ${t('schedule.deleteSlot')}` : `🔒 ${t('schedule.slotBooked')}`}
        </button>
      )}
    </div>
  );
};

// ──────────────────────────────────────────────────────────────
// SchedulePage
// ──────────────────────────────────────────────────────────────
const SchedulePage = () => {
  const { user } = useAuth();
  const { t }    = useTranslation();
  const isTeacher = user.role === 'teacher';
  const isStudent = user.role === 'student';

  const [schedules,   setSchedules]   = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [showModal,   setShowModal]   = useState(false);
  const [filter,      setFilter]      = useState('all');
  const [bookingSlot, setBookingSlot] = useState(null);

  const fetchSchedules = useCallback(async () => {
    setLoading(true);
    try {
      const filters = {};
      if (filter === 'available') filters.available = true;
      if (filter === 'booked')    filters.available = false;
      const data = await getSchedules(filters);
      setSchedules(data.data.schedules || []);
    } catch { toast.error(t('common.error')); }
    finally { setLoading(false); }
  }, [filter, t]);

  useEffect(() => { fetchSchedules(); }, [fetchSchedules]);

  const handleDelete = async (id) => {
    if (!window.confirm(t('schedule.confirmDelete'))) return;
    try {
      await deleteSchedule(id);
      toast.success('Slot deleted.');
      setSchedules((p) => p.filter((s) => s.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const handleCreated = (newSlot) => {
    setSchedules((p) => [...p, newSlot]);
    setShowModal(false);
  };

  return (
    <div className="container">
      <div className="page-header">
        <div className="page-heading">
          <h1 className="page-title">
            {isTeacher ? t('schedule.title') : t('schedule.titleStudent')}
          </h1>
          <p className="page-subtitle">
            {isTeacher ? t('schedule.subtitle') : t('schedule.subtitleStudent')}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="filter-bar" style={{ margin: 0 }}>
            <select
              id="schedule-filter"
              className="filter-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label={t('schedule.filter')}
            >
              <option value="all">{t('schedule.allSlots')}</option>
              <option value="available">{t('schedule.available')}</option>
              <option value="booked">{t('schedule.booked')}</option>
            </select>
          </div>
          {isTeacher && (
            <button id="add-slot-btn" className="btn btn-primary" onClick={() => setShowModal(true)}>
              ➕ {t('schedule.addSlot')}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="spinner-page">
          <div className="spinner" />
          <span>{t('common.loading')}</span>
        </div>
      ) : schedules.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h2 className="empty-title">{isTeacher ? t('schedule.noSlots') : t('schedule.noAvailableSlots')}</h2>
          <p className="empty-sub">{isTeacher ? t('schedule.noSlotsSub') : t('schedule.noAvailableSlotsSub')}</p>
          {isTeacher && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              ➕ {t('schedule.addSlot')}
            </button>
          )}
        </div>
      ) : (
        <div className="schedule-grid">
          {schedules.map((slot) => (
            <SlotCard
              key={slot.id}
              slot={slot}
              isTeacher={isTeacher}
              isStudent={isStudent}
              onDelete={handleDelete}
              onBook={setBookingSlot}
            />
          ))}
        </div>
      )}

      {showModal && (
        <CreateSlotModal onClose={() => setShowModal(false)} onCreated={handleCreated} />
      )}

      {/* Quick book modal triggered from schedule page for students */}
      {bookingSlot && (
        <QuickBookModal
          slot={bookingSlot}
          onClose={() => setBookingSlot(null)}
          onBooked={() => { setBookingSlot(null); fetchSchedules(); }}
        />
      )}
    </div>
  );
};

// ── Quick book confirmation inline ──
const QuickBookModal = ({ slot, onClose, onBooked }) => {
  const { t }     = useTranslation();
  const [note,    setNote]    = useState('');
  const [loading, setLoading] = useState(false);

  const handleBook = async (ev) => {
    ev.preventDefault();
    setLoading(true);
    try {
      await bookSlot({ schedule_id: slot.id, note });
      toast.success('🎉 ' + t('booking.confirmBooking'));
      onBooked();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">📅 {t('booking.confirmBooking')}</h2>
          <p className="modal-sub">{t('booking.aboutToBook')}</p>
        </div>

        <div className="booking-preview">
          <div className="booking-preview-title">{slot.title}</div>
          <div className="booking-preview-meta">
            <div className="booking-preview-row"><span className="booking-preview-icon">📆</span>{new Date(slot.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
            <div className="booking-preview-row"><span className="booking-preview-icon">🕐</span>{slot.time_slot}</div>
            {slot.location && <div className="booking-preview-row"><span className="booking-preview-icon">📍</span>{slot.location}</div>}
            <div className="booking-preview-row"><span className="booking-preview-icon">👤</span>{slot.teacher_name}</div>
          </div>
        </div>

        <form id="book-slot-form" onSubmit={handleBook}>
          <div className="form-group">
            <label className="form-label" htmlFor="booking-note">
              {t('booking.note')} <span style={{ color: 'var(--text-muted)', textTransform: 'none', letterSpacing: 0 }}>{t('booking.noteOptional')}</span>
            </label>
            <textarea
              id="booking-note"
              className="form-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('booking.notePlaceholder')}
              maxLength={500}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
            <button id="confirm-booking-btn" type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> {t('booking.confirming')}</> : t('booking.confirm')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SchedulePage;
