// src/services/dashboardService.js
import api from "./api";

export const getAdminDashboard = async () => {
  const response = await api.get("/dashboard/admin");
  return response.data;
};

export const getDeanDashboard = async () => {
  const response = await api.get("/dashboard/dean");
  return response.data;
};

export const getHODDashboard = async () => {
  const response = await api.get("/dashboard/hod");
  return response.data;
};

export const getTeacherDashboard = async () => {
  const response = await api.get("/dashboard/teacher");
  return response.data;
};

export const getStudentDashboard = async () => {
  const response = await api.get("/dashboard/student");
  return response.data;
};

export const getFinanceDashboard = async () => {
  const response = await api.get("/dashboard/finance");
  return response.data;
};

export const getHRDashboard = async () => {
  const response = await api.get("/dashboard/hr");
  return response.data;
};