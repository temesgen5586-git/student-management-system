/**
 * Payment processing and history
 */
import api from './api';

export const getPayments = async (params) => {
  const response = await api.get('/payments', { params });
  return response.data;
};

export const getPayment = async (id) => {
  const response = await api.get(`/payments/${id}`);
  return response.data;
};

/**
 * Record a new payment (usually from finance)
 */
export const createPayment = async (data) => {
  const response = await api.post('/payments', data);
  return response.data;
};

export const updatePayment = async (id, data) => {
  const response = await api.put(`/payments/${id}`, data);
  return response.data;
};

export const deletePayment = async (id) => {
  const response = await api.delete(`/payments/${id}`);
  return response.data;
};

/**
 * Process payment via gateway (initiate)
 */
export const initiatePayment = async (data) => {
  const response = await api.post('/payments/initiate', data);
  return response.data;
};

/**
 * Confirm payment after gateway callback
 */
export const confirmPayment = async (transactionId) => {
  const response = await api.post('/payments/confirm', { transactionId });
  return response.data;
};

/**
 * Get payment history for a student
 */
export const getStudentPayments = async (studentId) => {
  const response = await api.get(`/payments/student/${studentId}`);
  return response.data;
};