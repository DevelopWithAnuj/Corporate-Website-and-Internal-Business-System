import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiClient, setUnauthorizedHandler } from '../../services/apiClient.js';
import { AuthContext } from './AuthContext.jsx';

export default function AuthProvider({ children }) {
  const [profile, setProfile] = useState(undefined);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient.get('/auth/me');
      setProfile(data.profile);
      return data.profile;
    } catch (error) {
      if (
        error.code === 'UNAUTHORIZED' ||
        error.code === 'AUTH_SESSION_INVALID'
      ) {
        setProfile(null);
      } else {
        setProfile(null);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await apiClient.post('/auth/login', { email, password });
    setProfile(data.profile);
    return data.profile;
  }, []);

  const register = useCallback(
    async (registration) => apiClient.post('/auth/signup', registration),
    [],
  );

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setProfile(null));
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ loading, login, logout, profile, refresh, register }),
    [loading, login, logout, profile, refresh, register],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
