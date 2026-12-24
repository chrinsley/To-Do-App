import axios, {
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

import {
  getAccessToken,
  getRefreshToken,
  updateAccessToken,
  clearTokens,
  saveTokens,
} from "../tokenStorage/tokenStorage";

const BASE_URL = import.meta.env.VITE_API_URL
  ? new URL(import.meta.env.VITE_API_URL).origin
  : "http://127.0.0.1:8000";

// Main Axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Separate instance for refreshing tokens
const refreshClient = axios.create({
  baseURL: BASE_URL,
});

// Extend Axios configuration
declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

// Prevent multiple simultaneous refresh requests
let refreshPromise: Promise<string> | null = null;


// ==================================
// REQUEST INTERCEPTOR
// ==================================

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {

    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error: AxiosError) => {
    return Promise.reject(error);
  }
);


// ==================================
// RESPONSE INTERCEPTOR
// ==================================

axiosInstance.interceptors.response.use(

  // Successful response
  (response) => {
    return response;
  },

  // Error response
  async (error: AxiosError) => {

    const originalRequest = error.config;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    // Don't refresh authentication endpoints
    if (
      originalRequest.url?.includes("/api/token/") ||
      originalRequest.url?.includes("/api/login/")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {

      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        clearTokens();
        window.dispatchEvent(new Event("auth:logout"));
        return Promise.reject(error);
      }

      // Start one refresh request for concurrent failures
      if (!refreshPromise) {

        refreshPromise = refreshClient
          .post("/api/token/refresh/", {
            refresh: refreshToken,
          })
          .then((response) => {

            const newAccessToken = response.data.access;

            updateAccessToken(newAccessToken);

            // Save rotated refresh token if returned
            if (response.data.refresh) {
              saveTokens(
                newAccessToken,
                response.data.refresh
              );
            }

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      // Update original request
      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      // Retry original request
      return axiosInstance(originalRequest);

    } catch (refreshError) {

      // Only clear credentials when refresh is rejected
      if (
        axios.isAxiosError(refreshError) &&
        (
          refreshError.response?.status === 401 ||
          refreshError.response?.status === 400
        )
      ) {
        clearTokens();

        window.dispatchEvent(
          new Event("auth:logout")
        );
      }

      return Promise.reject(refreshError);
    }
  }
);

export default axiosInstance;
