import axios from 'axios';
import { isBackendConfigured, isNetworkOrUnavailableError } from '../../services/api';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

let accessToken = null;
let onUnauthorizedCallback = null;

export function setAdminAccessToken(token) {
  accessToken = token;
}

export function getAdminAccessToken() {
  return accessToken;
}

export function setOnUnauthorized(cb) {
  onUnauthorizedCallback = cb;
}

export const adminAxios = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 8000,
});

adminAxios.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

adminAxios.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (
      error.response?.status === 401 &&
      !original?._retry &&
      !original?.url?.includes('/admin/auth/login') &&
      !original?.url?.includes('/admin/auth/refresh')
    ) {
      original._retry = true;
      try {
        const refreshRes = await adminAxios.post('/admin/auth/refresh');
        const newToken = refreshRes.data?.data?.accessToken;
        if (newToken) {
          accessToken = newToken;
          original.headers.Authorization = `Bearer ${newToken}`;
          return adminAxios(original);
        }
      } catch {
        if (onUnauthorizedCallback) onUnauthorizedCallback();
      }
    }
    return Promise.reject(error);
  }
);

export async function withAdminFallback(apiFn, mockFn) {
  if (isBackendConfigured()) {
    try {
      return await apiFn();
    } catch (err) {
      if (!isNetworkOrUnavailableError(err)) {
        throw err;
      }
    }
  }
  return mockFn();
}
