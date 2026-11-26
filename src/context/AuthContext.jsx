import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setAuthToken, setUnauthorizedHandler } from '../services/apiClient.js';
import {
  fetchCurrentCaregiver,
  loginCaregiver,
  logoutCaregiver,
  registerCaregiver,
} from '../services/authService.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [caregiver, setCaregiver] = useState(null);
  const [authStatus, setAuthStatus] = useState('loading'); // 'loading' | 'authenticated' | 'unauthenticated'
  const [sessionError, setSessionError] = useState('');

  const refreshSession = useCallback(async () => {
    setAuthStatus('loading');
    setSessionError('');
    try {
      const profile = await fetchCurrentCaregiver();
      setCaregiver(profile);
      setAuthStatus('authenticated');
    } catch (err) {
      setCaregiver(null);
      setAuthToken('');
      setAuthStatus('unauthenticated');
      if (err?.status === 503 || err?.status === 0) {
        setSessionError(err.message);
      }
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setCaregiver(null);
      setAuthStatus('unauthenticated');
      setSessionError('Your session has expired. Please sign in again.');
    });

    refreshSession();

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [refreshSession]);

  const register = useCallback(async (payload) => {
    const data = await registerCaregiver(payload);
    setCaregiver(data.caregiver);
    setAuthStatus('authenticated');
    setSessionError('');
    return data.caregiver;
  }, []);

  const login = useCallback(async (payload) => {
    const data = await loginCaregiver(payload);
    setCaregiver(data.caregiver);
    setAuthStatus('authenticated');
    setSessionError('');
    return data.caregiver;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutCaregiver();
    } finally {
      setAuthToken('');
      setCaregiver(null);
      setAuthStatus('unauthenticated');
      setSessionError('');
    }
  }, []);

  const value = useMemo(
    () => ({
      caregiver,
      authStatus,
      sessionError,
      isAuthenticated: authStatus === 'authenticated' && Boolean(caregiver),
      register,
      login,
      logout,
      refreshSession,
    }),
    [caregiver, authStatus, sessionError, register, login, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
