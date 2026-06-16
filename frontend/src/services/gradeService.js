/**
 * Grade management for courses/classes
 */
import api from './api';

export const getGrades = async (params) => {
  const response = await api.get('/grades', { params });
  return response.data;
};

export const getGrade = async (id) => {
  const response = await api.get(`/grades/${id}`);
  return response.data;
};

/**
 * Create/update a grade for a student in a class offering
 */
export const createGrade = async (data) => {
  const response = await api.post('/grades', data);
  return response.data;
};

export const updateGrade = async (id, data) => {
  const response = await api.put(`/grades/${id}`, data);
  return response.data;
};

export const deleteGrade = async (id) => {
  const response = await api.delete(`/grades/${id}`);
  return response.data;
};

/**
 * Get grade sheet for a class offering (all students)
 */
export const getClassGradeSheet = async (offeringId) => {
  const response = await api.get(`/grades/class/${offeringId}`);
  return response.data;
};

/**
 * Get transcript for a student
 */
export const getStudentTranscript = async (studentId) => {
  const response = await api.get(`/grades/transcript/${studentId}`);
  return response.data;
};