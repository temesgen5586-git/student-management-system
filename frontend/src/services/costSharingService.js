/**
 * Cost sharing configuration (e.g., department/faculty cost allocation)
 */
import api from './api';

export const getCostSharingConfigs = async (params) => {
  const response = await api.get('/cost-sharing', { params });
  return response.data;
};

export const getCostSharingConfig = async (id) => {
  const response = await api.get(`/cost-sharing/${id}`);
  return response.data;
};

export const createCostSharingConfig = async (data) => {
  const response = await api.post('/cost-sharing', data);
  return response.data;
};

export const updateCostSharingConfig = async (id, data) => {
  const response = await api.put(`/cost-sharing/${id}`, data);
  return response.data;
};

export const deleteCostSharingConfig = async (id) => {
  const response = await api.delete(`/cost-sharing/${id}`);
  return response.data;
};

/**
 * Get cost sharing report for a period
 */
export const getCostSharingReport = async (params) => {
  const response = await api.get('/cost-sharing/report', { params });
  return response.data;
};