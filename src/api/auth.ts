import { apiClient, unwrap } from './client';
import type {
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  ResetPasswordPayload,
  VerifyEmailPayload,
} from '../types/auth';
import type { User, RegisterResult } from '../types/user';
import type { ApiResponse } from '../types/api';

export const authApi = {
  register: (payload: RegisterPayload) =>
    unwrap<RegisterResult>(apiClient.post<ApiResponse<RegisterResult>>('/auth/register', payload)),

  verifyEmail: (payload: VerifyEmailPayload) =>
    unwrap<null>(apiClient.post<ApiResponse<null>>('/auth/verify-email', payload)),

  resendVerification: (payload: { email: string }) =>
    unwrap<null>(apiClient.post<ApiResponse<null>>('/auth/resend-verification', payload)),

  login: (payload: LoginPayload) =>
    unwrap<LoginResponse>(apiClient.post<ApiResponse<LoginResponse>>('/auth/login', payload)),

  refresh: () =>
    unwrap<{ accessToken: string }>(
      apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh'),
    ),

  logout: (payload?: { refreshToken?: string }) =>
    unwrap<null>(apiClient.post<ApiResponse<null>>('/auth/logout', payload ?? {})),

  logoutAll: () => unwrap<null>(apiClient.post<ApiResponse<null>>('/auth/logout-all')),

  forgotPassword: (payload: ForgotPasswordPayload) =>
    unwrap<null>(apiClient.post<ApiResponse<null>>('/auth/forgot-password', payload)),

  resetPassword: (payload: ResetPasswordPayload) =>
    unwrap<null>(apiClient.post<ApiResponse<null>>('/auth/reset-password', payload)),

  changePassword: (payload: ChangePasswordPayload) =>
    unwrap<null>(apiClient.post<ApiResponse<null>>('/auth/change-password', payload)),

  me: () => unwrap<User>(apiClient.get<ApiResponse<User>>('/auth/me')),
};
