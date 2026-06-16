/**
 * Leave request and approval management
 */
import api from './api';

export const getLeaves = async (params) => {
  const response = await api.get('/leaves', { params });
  return response.data;
};

export const getLeave = async (id) => {
  const response = await api.get(`/leaves/${id}`);
  return response.data;
};

/**
 * Create a leave request (teacher/staff)
 */
export const createLeave = async (data) => {
  const response = await api.post('/leaves', data);
  return response.data;
};

export const updateLeave = async (id, data) => {
  const response = await api.put(`/leaves/${id}`, data);
  return response.data;
};

export const deleteLeave = async (id) => {
  const response = await api.delete(`/leaves/${id}`);
  return response.data;
};

/**
 * Approve or reject a leave request (HOD/HR)
 */
export const approveLeave = async (id, status, comment = '') => {
  const response = await api.patch(`/leaves/${id}/approve`, { status, comment });
  return response.data;
};

/**
 * Get leave balance for a staff/teacher
 */
export const getLeaveBalance = async (userId) => {
  const response = await api.get(`/leaves/balance/${userId}`);
  return response.data;
};