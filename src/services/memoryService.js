import {
  ApiRequestError,
  apiRequest,
  fetchAuthenticatedBlobUrl,
  getAuthToken,
  notifyUnauthorizedIfNeeded,
} from './apiClient.js';

export async function listMemories(filters = {}) {
  const params = new URLSearchParams();
  if (filters.patientId) params.set('patientId', filters.patientId);
  if (filters.familyMemberId) params.set('familyMemberId', filters.familyMemberId);
  if (filters.search) params.set('search', filters.search);
  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
  if (filters.dateTo) params.set('dateTo', filters.dateTo);

  const query = params.toString();
  const response = await apiRequest(`/api/memories${query ? `?${query}` : ''}`, {
    method: 'GET',
  });
  return response.data;
}

export async function getMemoryById(memoryId) {
  const response = await apiRequest(`/api/memories/${encodeURIComponent(memoryId)}`, {
    method: 'GET',
  });
  return response.data.memory;
}

export function uploadMemoryWithProgress({
  patientId,
  familyMemberId,
  title,
  caption,
  memoryDate,
  file,
  onProgress,
}) {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    formData.append('patientId', patientId);
    if (familyMemberId) formData.append('familyMemberId', familyMemberId);
    formData.append('title', title);
    formData.append('caption', caption || '');
    formData.append('memoryDate', memoryDate);
    formData.append('photo', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/memories');
    xhr.withCredentials = true;
    xhr.timeout = 30000;
    xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

    const token = getAuthToken();
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    if (xhr.upload && typeof onProgress === 'function') {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const pct = Math.min(100, Math.round((event.loaded / event.total) * 100));
          onProgress(pct);
        }
      };
    }

    xhr.onload = () => {
      let payload = null;
      try {
        payload = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        payload = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && payload?.success) {
        resolve(payload.data.memory);
        return;
      }

      notifyUnauthorizedIfNeeded('/api/memories', xhr.status);
      const message =
        payload?.error?.message || `Upload failed with status ${xhr.status}`;
      const code = payload?.error?.code || 'UPLOAD_ERROR';
      reject(new ApiRequestError(message, xhr.status || 500, code));
    };

    xhr.onerror = () => {
      reject(new ApiRequestError('Network error while uploading photograph.', 0, 'NETWORK_ERROR'));
    };

    xhr.ontimeout = () => {
      reject(new ApiRequestError('Upload timed out. Please try again.', 504, 'REQUEST_TIMEOUT'));
    };

    xhr.send(formData);
  });
}

export async function updateMemory(memoryId, payload) {
  const isFormData = typeof FormData !== 'undefined' && payload instanceof FormData;
  const response = await apiRequest(`/api/memories/${encodeURIComponent(memoryId)}`, {
    method: 'PATCH',
    body: isFormData ? payload : JSON.stringify(payload),
    timeoutMs: isFormData ? 30000 : 8000,
  });
  return response.data.memory;
}

export async function deleteMemory(memoryId) {
  return apiRequest(`/api/memories/${encodeURIComponent(memoryId)}`, {
    method: 'DELETE',
  });
}

export { fetchAuthenticatedBlobUrl };
