import { apiClient, unwrap } from './client';
import type { User } from '../types/user';
import type { ApiResponse } from '../types/api';

export const usersApi = {
  search: (q: string) =>
    unwrap<User[]>(apiClient.get<ApiResponse<User[]>>('/users/search', { params: { q } })),

  me: () => unwrap<User>(apiClient.get<ApiResponse<User>>('/users/me')),

  updateMe: (payload: Partial<Pick<User, 'displayName' | 'bio' | 'avatarUrl'>>) =>
    unwrap<User>(apiClient.patch<ApiResponse<User>>('/users/me', payload)),

  byId: (id: string) => unwrap<User>(apiClient.get<ApiResponse<User>>(`/users/${id}`)),

  lastSeen: (id: string) =>
    unwrap<{ lastSeenAt: string | null }>(
      apiClient.get<ApiResponse<{ lastSeenAt: string | null }>>(`/users/${id}/last-seen`),
    ),
};
