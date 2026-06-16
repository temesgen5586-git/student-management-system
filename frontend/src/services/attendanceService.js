/**
 * Attendance tracking and management
 */
import api from './api';

/**
 * Get attendance records with filters (date, class, student)
 */
export const getAttendance = async (params) => {
  const response = await api.get('/attendance', { params });
  return response.data;
};

/**
 * Mark attendance for a class session
 * @param {object} data - { classOfferingId, date, records: [{studentId, status}] }
 */
export const markAttendance = async (data) => {
  const response = await api.post('/attendance', data);
  return response.data;
};

/**
 * Update a single attendance record
 */
export const updateAttendance = async (id, data) => {
  const response = await api.put(`/attendance/${id}`, data);
  return response.data;
};

/**
 * Get attendance summary for a student
 */
export const getStudentAttendanceSummary = async (studentId, params) => {
  const response = await api.get(`/attendance/student/${studentId}`, { params });
  return response.data;
};

/**
 * Get attendance summary for a class
 */
export const getClassAttendanceSummary = async (offeringId, params) => {
  const response = await api.get(`/attendance/class/${offeringId}`, { params });
  return response.data;
};