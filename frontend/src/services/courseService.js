/**
 * Course catalog management
 */
import api from './api';

export const getCourses = async (params) => {
  const response = await api.get('/courses', { params });
  return response.data;
};

export const getCourse = async (id) => {
  const response = await api.get(`/courses/${id}`);
  return response.data;
};

export const createCourse = async (data) => {
  const response = await api.post('/courses', data);
  return response.data;
};

export const updateCourse = async (id, data) => {
  const response = await api.put(`/courses/${id}`, data);
  return response.data;
};

export const deleteCourse = async (id) => {
  const response = await api.delete(`/courses/${id}`);
  return response.data;
};

/**
 * Get all class offerings for a course
 */
export const getCourseOfferings = async (courseId) => {
  const response = await api.get(`/courses/${courseId}/offerings`);
  return response.data;
};