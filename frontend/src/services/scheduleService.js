import api from './api';

/**
 * Get all schedules.
 * @param {{ available?: boolean, teacherId?: number }} filters
 */
export const getSchedules = async (filters = {}) => {
  const params = {};
  if (filters.available !== undefined) params.available = filters.available;
  if (filters.teacherId)               params.teacherId = filters.teacherId;
  const response = await api.get('/schedules', { params });
  return response.data;
};

/**
 * Get a single schedule by ID.
 */
export const getScheduleById = async (id) => {
  const response = await api.get(`/schedules/${id}`);
  return response.data;
};

/**
 * Create a new schedule slot (teacher).
 */
export const createSchedule = async (data) => {
  const response = await api.post('/schedules', data);
  return response.data;
};

/**
 * Update a schedule slot (teacher).
 */
export const updateSchedule = async (id, data) => {
  const response = await api.put(`/schedules/${id}`, data);
  return response.data;
};

/**
 * Delete a schedule slot (teacher).
 */
export const deleteSchedule = async (id) => {
  const response = await api.delete(`/schedules/${id}`);
  return response.data;
};
