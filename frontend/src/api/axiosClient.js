import axios from 'axios';

import { clearSession, getSession, saveSession } from '../services/authStorage';
import { API_BASE_URL } from '../utils/constants';

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

let logoutHandler = null;
let refreshPromise = null;

export const setAxiosUnauthorizedHandler = (handler) => {
  logoutHandler = handler;
};

const shouldSkipRefresh = (error, originalRequest) => {
  if (!originalRequest || originalRequest._retry) {
    return true;
  }

  if (error.response?.status !== 401) {
    return true;
  }

  return (
    originalRequest.url?.includes('/auth/login') ||
    originalRequest.url?.includes('/auth/refresh-token')
  );
};

const handleLogoutFallback = async () => {
  await clearSession();

  if (logoutHandler) {
    await logoutHandler();
  }
};

const refreshAuthSession = async (session) => {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post('/auth/refresh-token', {
        refreshToken: session.refreshToken,
      })
      .then(async (response) => {
        const nextSession = {
          ...session,
          accessToken: response.data.data.accessToken,
          refreshToken: response.data.data.refreshToken,
          user: response.data.data.user,
        };
        await saveSession(nextSession);
        return nextSession;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

axiosClient.interceptors.request.use(async (config) => {
  const session = await getSession();
  
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }

  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (shouldSkipRefresh(error, originalRequest)) {
      return Promise.reject(error);
    }

    const session = await getSession();
    if (!session?.refreshToken) {
      await handleLogoutFallback();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const nextSession = await refreshAuthSession(session);
      originalRequest.headers.Authorization = `Bearer ${nextSession.accessToken}`;
      return axiosClient(originalRequest);
    } catch (refreshError) {
      await handleLogoutFallback();
      return Promise.reject(refreshError);
    }
  },
);

export default axiosClient;
