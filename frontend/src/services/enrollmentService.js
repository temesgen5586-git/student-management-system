/**
 * Student enrollment (registration) management
 */
import api from './api';

export const getEnrollments = async (params) => {
  const response = await api.get('/enrollments', { params });
  return response.data;
};

export const getEnrollment = async (id) => {
  const response = await api.get(`/enrollments/${id}`);
  return response.data;
};

export const createEnrollment = async (data) => {
  const response = await api.post('/enrollments', data);
  return response.data;
};

export const updateEnrollment = async (id, data) => {
  const response = await api.put(`/enrollments/${id}`, data);
  return response.data;
};

export const deleteEnrollment = async (id) => {
  const response = await api.delete(`/enrollments/${id}`);
  return response.data;
};

/**
 * Drop a student from a class (update status)
 */
export const dropEnrollment = async (id) => {
  const response = await api.patch(`/enrollments/${id}/drop`);
  return response.data;
};