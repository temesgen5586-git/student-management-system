/**
 * System settings (global configuration)
 */
import api from './api';

/**
 * Get all settings (admin only)
 */
export const getSettings = async () => {
  const response = await api.get('/settings');
  return response.data;
};

/**
 * Get a specific setting by key
 */
export const getSetting = async (key) => {
  const response = await api.get(`/settings/${key}`);
  return response.data;
};

/**
 * Update a setting
 */
export const updateSetting = async (key, value) => {
  const response = await api.put(`/settings/${key}`, { value });
  return response.data;
};

/**
 * Bulk update settings
 */
export const updateSettings = async (settings) => {
  const response = await api.put('/settings', settings);
  return response.data;
};