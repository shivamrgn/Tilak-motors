import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const apiClient = axios.create({
  baseURL: API_BASE_URL || '/api',
  timeout: 6000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function isBackendConfigured() {
  return Boolean(API_BASE_URL);
}

export function isNetworkOrUnavailableError(error) {
  return (
    !error?.response ||
    error.code === 'ERR_NETWORK' ||
    error.code === 'ECONNABORTED' ||
    error.response?.status >= 500
  );
}
