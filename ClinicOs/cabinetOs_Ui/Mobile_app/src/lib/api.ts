import axios, { AxiosError, type AxiosRequestConfig } from 'axios';

import { API_BASE_URL } from '@/config/api';
import {
  getAccessToken,
  saveTokens,
} from '@/lib/token-storage';
import { useAuthStore } from '@/store/auth-store';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// routes d'authentification : pas de tentative de refresh dessus
const AUTH_EXCLUDED_PATHS = [
  '/authentification/login',
  '/authentification/register',
  '/authentification/refresh',
];

type RetriableConfig = AxiosRequestConfig & { _retried?: boolean };

// refresh en one-shot : les requetes 401 simultanees partagent le meme appel
let refreshPromise: Promise<string | null> | null = null;

async function requestNewAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = await useAuthStore.getState().refreshToken;
      if (!refreshToken) return null;
      try {
        const { data } = await axios.post<{
          access_token: string;
          refresh_token: string;
        }>(`${API_BASE_URL}/authentification/refresh`, {
          refresh_token: refreshToken,
        });
        await saveTokens(data.access_token, data.refresh_token);
        const email = useAuthStore.getState().email;
        if (email) {
          useAuthStore
            .getState()
            .setTokens(data.access_token, data.refresh_token, email);
        }
        return data.access_token;
      } catch {
        await useAuthStore.getState().logout();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const axiosError = error as AxiosError;
    const config = axiosError.config as RetriableConfig | undefined;
    const status = axiosError.response?.status;
    const url = config?.url ?? '';

    const isExcluded = AUTH_EXCLUDED_PATHS.some((path) => url.includes(path));

    // 401 -> tenter un refresh puis rejouer la requete une seule fois
    if (status === 401 && config && !config._retried && !isExcluded) {
      config._retried = true;
      const newToken = await requestNewAccessToken();
      if (newToken) {
        return api(config);
      }
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string | string[] }
      | string
      | undefined;

    if (typeof data === 'string' && data.length > 0) {
      return data;
    }
    if (data && typeof data === 'object') {
      if (Array.isArray(data.message)) {
        return data.message.join('\n');
      }
      if (typeof data.message === 'string') {
        return data.message;
      }
    }
    return error.message ?? 'Une erreur est survenue';
  }
  return 'Une erreur est survenue';
}
