/**
 * Fee structure definition and management
 */
import api from './api';

export const getFeeStructures = async (params) => {
  const response = await api.get('/fees', { params });
  return response.data;
};

export const getFeeStructure = async (id) => {
  const response = await api.get(`/fees/${id}`);
  return response.data;
};

export const createFeeStructure = async (data) => {
  const response = await api.post('/fees', data);
  return response.data;
};

export const updateFeeStructure = async (id, data) => {
  const response = await api.put(`/fees/${id}`, data);
  return response.data;
};

export const deleteFeeStructure = async (id) => {
  const response = await api.delete(`/fees/${id}`);
  return response.data;
};

/**
 * Get fee breakdown for a student
 */
export const getStudentFees = async (studentId) => {
  const response = await api.get(`/fees/student/${studentId}`);
  return response.data;
};