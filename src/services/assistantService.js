import { apiRequest } from './apiClient.js';

const ASSISTANT_CHAT_TIMEOUT_MS = 24000;

export async function fetchAssistantStatus({ signal } = {}) {
  const response = await apiRequest('/api/assistant/status', {
    method: 'GET',
    signal,
  });
  return response.data;
}

export async function sendAssistantMessage({ message, history = [], signal }) {
  const response = await apiRequest('/api/assistant/chat', {
    method: 'POST',
    body: JSON.stringify({ message, history }),
    timeoutMs: ASSISTANT_CHAT_TIMEOUT_MS,
    signal,
  });
  return response.data;
}
