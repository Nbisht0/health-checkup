import { apiRequest } from './apiClient.js';

export async function listPatients() {
  const response = await apiRequest('/api/patients', { method: 'GET' });
  return response.data.patients;
}

export async function createPatient(payload) {
  const response = await apiRequest('/api/patients', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response.data.patient;
}

export async function getPatientById(patientId) {
  const response = await apiRequest(`/api/patients/${encodeURIComponent(patientId)}`, {
    method: 'GET',
  });
  return response.data.patient;
}

export async function updatePatient(patientId, payload) {
  const response = await apiRequest(`/api/patients/${encodeURIComponent(patientId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return response.data.patient;
}

export async function deletePatient(patientId) {
  return apiRequest(`/api/patients/${encodeURIComponent(patientId)}`, {
    method: 'DELETE',
  });
}
