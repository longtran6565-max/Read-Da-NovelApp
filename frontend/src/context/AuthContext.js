import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import authApi from '../api/authApi';
import userApi from '../api/userApi';
import { clearSession, getSession, saveSession } from '../services/authStorage';
import { setAxiosUnauthorizedHandler } from '../api/axiosClient';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    const profileResponse = await userApi.getProfile();
    setUser(profileResponse.data.data);

    const session = await getSession();
    if (session) {
      await saveSession({
        ...session,
        user: profileResponse.data.data,
      });
    }

    return profileResponse.data.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (_error) {
      // Ignore remote logout errors and clear local session.
    }

    await clearSession();
    setUser(null);
  }, []);

  useEffect(() => {
    setAxiosUnauthorizedHandler(logout);
  }, [logout]);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const session = await getSession();

        if (!session) {
          setUser(null);
          return;
        }

        if (session.user) {
          setUser(session.user);
        }

        await loadProfile();
      } catch (_error) {
        await clearSession();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrap();
  }, [loadProfile]);

  const login = useCallback(async (payload) => {
    const response = await authApi.login(payload);
    await saveSession(response.data.data);
    setUser(response.data.data.user);
    return response.data.data;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await authApi.register(payload);
    await saveSession(response.data.data);
    setUser(response.data.data.user);
    return response.data.data;
  }, []);

  const refreshProfile = useCallback(async () => {
    return loadProfile();
  }, [loadProfile]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
      refreshProfile,
      setUser,
    }),
    [user, isLoading, login, logout, refreshProfile, register],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
