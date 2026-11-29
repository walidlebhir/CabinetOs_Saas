import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  saveAccessToken,
  saveRefreshToken,
} from "@/lib/auth-storage";
import { useLoadingStore } from "@/lib/loading-store";

export const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});


api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  useLoadingStore.getState().begin();
  return config;
});


// routes d'authentification : pas de tentative de refresh dessus
const AUTH_EXCLUDED_PATHS = [
  "/authentification/login",
  "/authentification/register",
  "/authentification/refresh",
];

type RetriableConfig = AxiosRequestConfig & { _retried?: boolean };

// refresh en one-shot : les requetes 401 simultanees partagent le meme appel
let refreshPromise: Promise<string | null> | null = null;

function requestNewAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = getRefreshToken();
      if (!refreshToken) return null;
      try {
        const { data } = await axios.post<{
          access_token: string;
          refresh_token: string;
        }>("/api/authentification/refresh", { refresh_token: refreshToken });
        saveAccessToken(data.access_token);
        saveRefreshToken(data.refresh_token);
        return data.access_token;
      } catch {
        clearSession();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => {
    useLoadingStore.getState().end();
    return response;
  },
  async (error) => {
    useLoadingStore.getState().end();

    const axiosError = error as AxiosError;
    const config = axiosError.config as RetriableConfig | undefined;
    const status = axiosError.response?.status;
    const url = config?.url ?? "";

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
