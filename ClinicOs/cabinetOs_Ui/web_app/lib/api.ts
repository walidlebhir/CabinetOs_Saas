import axios from "axios";
import { getAccessToken } from "@/lib/auth-storage";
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

api.interceptors.response.use(
  (response) => {
    useLoadingStore.getState().end();
    return response;
  },
  (error) => {
    useLoadingStore.getState().end();
    return Promise.reject(error);
  }
);
