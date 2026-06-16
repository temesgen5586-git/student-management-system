/**
 * Certificate management (issuance, verification, download)
 */
import api from './api';

export const getCertificates = async (params) => {
  const response = await api.get('/certificates', { params });
  return response.data;
};

export const getCertificate = async (id) => {
  const response = await api.get(`/certificates/${id}`);
  return response.data;
};

/**
 * Request a new certificate (student)
 */
export const requestCertificate = async (data) => {
  const response = await api.post('/certificates', data);
  return response.data;
};

/**
 * Update certificate status (approve/reject) by dean/HOD
 */
export const updateCertificateStatus = async (id, status) => {
  const response = await api.patch(`/certificates/${id}/status`, { status });
  return response.data;
};

export const deleteCertificate = async (id) => {
  const response = await api.delete(`/certificates/${id}`);
  return response.data;
};

/**
 * Download certificate PDF (returns blob)
 */
export const downloadCertificate = async (id) => {
  const response = await api.get(`/certificates/${id}/download`, {
    responseType: 'blob',
  });
  return response.data;
};

/**
 * Verify a certificate by unique code
 */
export const verifyCertificate = async (code) => {
  const response = await api.get(`/certificates/verify/${code}`);
  return response.data;
};