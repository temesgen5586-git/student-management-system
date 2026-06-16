// src/services/studentService.js
import api from "./api";

export const getStudents = async (params) => {
  const response = await api.get("/students", { params });
  return response.data;
};

export const getStudent = async (id) => {
  const response = await api.get(`/students/${id}`);
  return response.data;
};

export const createStudent = async (data) => {
  const response = await api.post("/students", data);
  return response.data;
};

export const updateStudent = async (id, data) => {
  const response = await api.put(`/students/${id}`, data);
  return response.data;
};

export const deleteStudent = async (id) => {
  const response = await api.delete(`/students/${id}`);
  return response.data;
};

export const getStudentEnrollments = async (studentId) => {
  const response = await api.get(`/students/${studentId}/enrollments`);
  return response.data;
};

export const getStudentAttendance = async (studentId, params) => {
  const response = await api.get(`/students/${studentId}/attendance`, { params });
  return response.data;
};

export const getStudentGrades = async (studentId) => {
  const response = await api.get(`/students/${studentId}/grades`);
  return response.data;
};