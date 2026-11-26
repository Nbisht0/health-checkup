import { useCallback, useEffect, useState } from 'react';
import { fetchBackendHealth } from '../services/apiClient.js';

export function useBackendHealth() {
  const [status, setStatus] = useState('loading'); // 'loading' | 'connected' | 'error'
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const checkHealth = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      const result = await fetchBackendHealth();
      setData(result);
      setStatus('connected');
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : 'Unable to reach backend service.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return {
    status,
    data,
    error,
    refresh: checkHealth,
  };
}
