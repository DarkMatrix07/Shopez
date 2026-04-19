import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser, loginUser, registerUser } from '../api/auth.js';
import { setAuthToken } from '../api/http.js';

const AUTH_STORAGE_KEY = 'shopez_auth';

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const value = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function writeStoredAuth(auth) {
  if (!auth) {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    const storedAuth = readStoredAuth();
    setAuthToken(storedAuth?.token || null);
    return storedAuth;
  });
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  const token = auth?.token || null;
  const user = auth?.user || null;
  const isAuthenticated = Boolean(token && user);

  useEffect(() => {
    setAuthToken(token);
  }, [token]);

  useEffect(() => {
    let isMounted = true;

    async function refreshUser() {
      if (!token) {
        setIsBootstrapping(false);
        return;
      }

      try {
        const data = await fetchCurrentUser();
        if (!isMounted) return;

        const nextAuth = { token, user: data.user };
        setAuth(nextAuth);
        writeStoredAuth(nextAuth);
      } catch {
        if (!isMounted) return;

        setAuth(null);
        writeStoredAuth(null);
      } finally {
        if (isMounted) setIsBootstrapping(false);
      }
    }

    refreshUser();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    const nextAuth = { token: data.token, user: data.user };
    setAuth(nextAuth);
    writeStoredAuth(nextAuth);
    setAuthToken(data.token);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    const nextAuth = { token: data.token, user: data.user };
    setAuth(nextAuth);
    writeStoredAuth(nextAuth);
    setAuthToken(data.token);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setAuth(null);
    writeStoredAuth(null);
    setAuthToken(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated,
      isAdmin: user?.role === 'admin',
      isBootstrapping,
      login,
      register,
      logout,
    }),
    [isAuthenticated, isBootstrapping, login, logout, register, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);

  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return value;
}
