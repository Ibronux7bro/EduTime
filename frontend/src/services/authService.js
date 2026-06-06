import api from './api';

/**
 * Register a new user.
 * @param {{ name, email, password, role }} data
 */
export const register = async (data) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

/**
 * Log in and return { user, token }.
 * @param {{ email, password }} credentials
 */
export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

/**
 * Get the currently authenticated user's profile.
 */
export const getMe = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};
