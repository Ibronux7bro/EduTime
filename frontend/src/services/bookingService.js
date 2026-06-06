import api from './api';

/**
 * Get bookings for the current user (role-filtered by server).
 */
export const getBookings = async () => {
  const response = await api.get('/bookings');
  return response.data;
};

/**
 * Book a schedule slot.
 * @param {{ schedule_id: number, note?: string }} data
 */
export const bookSlot = async (data) => {
  const response = await api.post('/book', data);
  return response.data;
};

/**
 * Cancel a booking.
 * @param {number} bookingId
 */
export const cancelBooking = async (bookingId) => {
  const response = await api.post(`/cancel/${bookingId}`);
  return response.data;
};
