import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { getSchedules }                         from '../services/scheduleService';
import { getBookings, bookSlot, cancelBooking } from '../services/bookingService';

// ──────────────────────────────────────────────────────────────
// Booking Confirmation Modal
// ──────────────────────────────────────────────────────────────
const BookModal = ({ schedule, onClose, onBooked }) => {
  const { t }     = useTranslation();
  const [note,    setNote]    = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setLoading(true);
    try {
      await bookSlot({ schedule_id: schedule.id, note });
      toast.success('🎉 Slot booked successfully!');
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
          <div className="booking-preview-title">{schedule.title}</div>
          <div className="booking-preview-meta">
            <div className="booking-preview-row">
              <span className="booking-preview-icon">📆</span>
              {new Date(schedule.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <div className="booking-preview-row">
              <span className="booking-preview-icon">🕐</span>
              {schedule.time_slot}
            </div>
            {schedule.location && (
              <div className="booking-preview-row">
                <span className="booking-preview-icon">📍</span>
                {schedule.location}
              </div>
            )}
            <div className="booking-preview-row">
              <span className="booking-preview-icon">👤</span>
              {schedule.teacher_name}
            </div>
          </div>
        </div>

        <form id="book-slot-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="book-note">
              {t('booking.note')}{' '}
              <span style={{ color: 'var(--text-muted)', textTransform: 'none', letterSpacing: 0 }}>
                {t('booking.noteOptional')}
              </span>
            </label>
            <textarea
              id="book-note"
              className="form-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('booking.notePlaceholder')}
              maxLength={500}
            />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t('common.cancel')}
            </button>
            <button id="confirm-booking-btn" type="submit" className="btn btn-primary" disabled={loading}>
              {loading
                ? <><span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }} /> {t('booking.confirming')}</>
                : t('booking.confirm')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────────────────────
// BookingPage
// ──────────────────────────────────────────────────────────────
const BookingPage = () => {
  const { user } = useAuth();
  const { t }    = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [availableSlots, setAvailableSlots] = useState([]);
  const [myBookings,     setMyBookings]     = useState([]);
  const [selectedSlot,   setSelectedSlot]   = useState(null);
  const [loading,        setLoading]        = useState(true);
  const [activeTab,      setActiveTab]      = useState(
    searchParams.get('schedule') ? 'available' : 'mybookings'
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [bookRes, schedRes] = await Promise.all([
        getBookings(),
        user.role === 'student' ? getSchedules({ available: true }) : Promise.resolve(null),
      ]);
      setMyBookings(bookRes.data.bookings || []);
      if (user.role === 'student' && schedRes) {
        setAvailableSlots(schedRes.data.schedules || []);
        const preId = searchParams.get('schedule');
        if (preId) {
          const pre = schedRes.data.schedules?.find((s) => s.id === parseInt(preId, 10));
          if (pre) setSelectedSlot(pre);
          setSearchParams({}, { replace: true });
        }
      }
    } catch { toast.error(t('common.error')); }
    finally { setLoading(false); }
  }, [user.role, searchParams, setSearchParams, t]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm(t('booking.confirmCancel'))) return;
    try {
      await cancelBooking(bookingId);
      toast.success('Booking cancelled.');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || t('common.error'));
    }
  };

  const handleBooked = () => {
    setSelectedSlot(null);
    fetchData();
    setActiveTab('mybookings');
  };

  if (loading) {
    return (
      <div className="spinner-page">
        <div className="spinner" />
        <span>{t('common.loading')}</span>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <div className="page-heading">
          <h1 className="page-title">
            {user.role === 'student' ? t('booking.title') : t('booking.titleTeacher')}
          </h1>
          <p className="page-subtitle">
            {user.role === 'student' ? t('booking.subtitle') : t('booking.subtitleTeacher')}
          </p>
        </div>
      </div>

      {/* Tabs – students only */}
      {user.role === 'student' && (
        <div className="tabs">
          <button
            id="tab-mybookings"
            className={`tab-btn ${activeTab === 'mybookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('mybookings')}
          >
            {t('booking.myBookingsTab')} ({myBookings.length})
          </button>
          <button
            id="tab-available"
            className={`tab-btn ${activeTab === 'available' ? 'active' : ''}`}
            onClick={() => setActiveTab('available')}
          >
            {t('booking.bookSlotTab')} ({availableSlots.length})
          </button>
        </div>
      )}

      {/* ── My Bookings table ── */}
      {(activeTab === 'mybookings' || user.role !== 'student') && (
        myBookings.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h2 className="empty-title">{t('booking.noBookings')}</h2>
            <p className="empty-sub">
              {user.role === 'student' ? t('booking.noBookingsSub') : t('booking.noBookingsTeacher')}
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t('booking.session')}</th>
                  <th>{t('booking.date')}</th>
                  <th>{t('booking.time')}</th>
                  {user.role === 'student' && <th>{t('booking.teacher')}</th>}
                  {user.role !== 'student' && <th>{t('booking.studentName')}</th>}
                  <th>{t('booking.location')}</th>
                  <th>{t('booking.status')}</th>
                  <th>{t('booking.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {myBookings.map((b, idx) => (
                  <tr key={b.id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{idx + 1}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{b.title}</td>
                    <td>{new Date(b.date).toLocaleDateString()}</td>
                    <td>{b.time_slot}</td>
                    {user.role === 'student'  && <td>{b.teacher_name}</td>}
                    {user.role !== 'student'  && <td>{b.student_name}</td>}
                    <td>{b.location || '—'}</td>
                    <td>
                      <span className={`badge badge-${b.status}`}>
                        {t(`booking.status${b.status.charAt(0).toUpperCase() + b.status.slice(1)}`)}
                      </span>
                    </td>
                    <td>
                      {b.status !== 'cancelled' && (
                        <button
                          id={`cancel-booking-${b.id}`}
                          className="btn btn-danger btn-xs"
                          onClick={() => handleCancel(b.id)}
                        >
                          {t('booking.cancelBooking')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* ── Available Slots (student) ── */}
      {user.role === 'student' && activeTab === 'available' && (
        availableSlots.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h2 className="empty-title">{t('schedule.noAvailableSlots')}</h2>
            <p className="empty-sub">{t('schedule.noAvailableSlotsSub')}</p>
          </div>
        ) : (
          <div className="schedule-grid">
            {availableSlots.map((slot) => (
              <div key={slot.id} className="slot-card available card-interactive">
                <div className="slot-card-header">
                  <h3 className="slot-title">{slot.title}</h3>
                  <span className="badge badge-available">{t('schedule.available')}</span>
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
                  <div className="slot-meta-item">
                    <span className="slot-meta-icon">👤</span>
                    {slot.teacher_name}
                  </div>
                </div>
                <button
                  id={`book-btn-${slot.id}`}
                  className="btn btn-primary btn-full btn-sm"
                  onClick={() => setSelectedSlot(slot)}
                >
                  {t('schedule.bookSlot')} →
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {/* Confirmation modal */}
      {selectedSlot && (
        <BookModal
          schedule={selectedSlot}
          onClose={() => setSelectedSlot(null)}
          onBooked={handleBooked}
        />
      )}
    </div>
  );
};

export default BookingPage;
