/**
 * Faculty (college/school) management
 */
import api from './api';

export const getFaculties = async (params) => {
  const response = await api.get('/faculties', { params });
  return response.data;
};

export const getFaculty = async (id) => {
  const response = await api.get(`/faculties/${id}`);
  return response.data;
};

export const createFaculty = async (data) => {
  const response = await api.post('/faculties', data);
  return response.data;
};

export const updateFaculty = async (id, data) => {
  const response = await api.put(`/faculties/${id}`, data);
  return response.data;
};

export const deleteFaculty = async (id) => {
  const response = await api.delete(`/faculties/${id}`);
  return response.data;
};

/**
 * Get departments under a faculty
 */
export const getFacultyDepartments = async (facultyId) => {
  const response = await api.get(`/faculties/${facultyId}/departments`);
  return response.data;
};