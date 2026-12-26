import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { clearAccessToken, refreshAccessToken, setAccessToken } from '../api/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Load the currently authenticated user's details.
  const loadUser = useCallback(async () => {
    try {
      const { data } = await api.get('/me');
      setUser(data);
      return data;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  // Set the access token received after OAuth login.
  const loginWithToken = useCallback(async (token) => {
    setAccessToken(token);
    return loadUser();
  }, [loadUser]);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); }
    finally { clearAccessToken(); setUser(null); }
  }, []);

  // Restore the user's session when the app starts.
  useEffect(() => {
    // The callback page handles authentication separately.
    if (window.location.pathname === '/auth/callback') { setLoading(false); return; }
    refreshAccessToken()
      .then(loadUser)
      .catch(() => { }) // No valid refresh cookie means the user stays logged out.
      .finally(() => setLoading(false));
  }, [loadUser]);

  // Clear the user state if the refresh token becomes invalid.
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, []);

  // Keep the context value stable between renders when its dependencies haven't changed.
  const value = useMemo(
    () => ({ user, loading, loginWithToken, logout, refresh: loadUser }),
    [user, loading, loginWithToken, logout, loadUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);