import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { env } from '../config/env';
import { getAccessToken, setAccessToken, clearAccessToken } from '@/lib/auth-token';
import { updateSocketToken } from '../socket/manager';
import { ApiError, type ApiResponse } from '@/types/api';

/**
 * Shared Axios instance. `withCredentials: true` is required so the browser
 * automatically sends the httpOnly refresh-token cookie on every request.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
});

// --- Refresh single-flight state -------------------------------------------
let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string | null) => void;
  reject: (error: unknown) => void;
}> = [];

function flushQueue(token: string | null, error?: unknown) {
  pendingQueue.forEach((entry) => (error ? entry.reject(error) : entry.resolve(token)));
  pendingQueue = [];
}

// Attach the bearer token (if any) on every outgoing request.
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, attempt one token refresh using the httpOnly cookie, then retry the
// original request. Concurrent 401s wait on the in-flight refresh.
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse>) => {
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (!original) return Promise.reject(error);

    const status = error.response?.status;
    const isRefreshCall = original.url?.includes('/auth/refresh');

    if (status !== 401 || original._retry || isRefreshCall) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({
          resolve: (token) => {
            if (token) original.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(original));
          },
          reject,
        });
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post<ApiResponse<{ accessToken: string }>>(
        `${env.apiBaseUrl}/auth/refresh`,
        {},
        { withCredentials: true },
      );
      const newToken = data.data.accessToken;
      setAccessToken(newToken);
      updateSocketToken();
      flushQueue(newToken);
      original.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(original);
    } catch (refreshError) {
      flushQueue(null, refreshError);
      clearAccessToken();
      // Signal the app to drop the session and redirect to login.
      window.dispatchEvent(new Event('auth:logout'));
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

/**
 * Unwrap the backend's `ApiResponse` envelope and throw a typed ApiError on
 * failure. Call sites: `unwrap<T>(apiClient.get<ApiResponse<T>>('/x'))`.
 */
export async function unwrap<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  try {
    const { data } = await promise;
    return data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.data) {
      const res = error.response.data as ApiResponse;
      throw new ApiError(
        res.message ?? error.message,
        res.statusCode ?? error.response.status,
        res.success ?? false,
      );
    }
    throw error;
  }
}
