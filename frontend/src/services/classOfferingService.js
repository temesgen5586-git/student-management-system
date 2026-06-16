/**
 * Class offering (section/semester) management
 */
import api from './api';

export const getClassOfferings = async (params) => {
  const response = await api.get('/class-offerings', { params });
  return response.data;
};

export const getClassOffering = async (id) => {
  const response = await api.get(`/class-offerings/${id}`);
  return response.data;
};

export const createClassOffering = async (data) => {
  const response = await api.post('/class-offerings', data);
  return response.data;
};

export const updateClassOffering = async (id, data) => {
  const response = await api.put(`/class-offerings/${id}`, data);
  return response.data;
};

export const deleteClassOffering = async (id) => {
  const response = await api.delete(`/class-offerings/${id}`);
  return response.data;
};

/**
 * Get enrolled students in a class
 */
export const getClassEnrollments = async (offeringId) => {
  const response = await api.get(`/class-offerings/${offeringId}/enrollments`);
  return response.data;
};

/**
 * Get attendance for a class session
 */
export const getClassAttendance = async (offeringId, date) => {
  const response = await api.get(`/class-offerings/${offeringId}/attendance`, { params: { date } });
  return response.data;
};