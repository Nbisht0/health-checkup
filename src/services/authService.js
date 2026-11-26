import { apiRequest, setAuthToken } from './apiClient.js';

export async function registerCaregiver(payload) {
  const response = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (response?.data?.token) {
    setAuthToken(response.data.token);
  }
  return response.data;
}

export async function loginCaregiver(payload) {
  const response = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (response?.data?.token) {
    setAuthToken(response.data.token);
  }
  return response.data;
}

export async function logoutCaregiver() {
  try {
    await apiRequest('/api/auth/logout', { method: 'POST' });
  } finally {
    setAuthToken('');
  }
}

export async function fetchCurrentCaregiver() {
  const response = await apiRequest('/api/auth/me', { method: 'GET' });
  return response.data.caregiver;
}
