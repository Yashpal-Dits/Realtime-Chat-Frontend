import { apiClient, unwrap } from './client';
import type { Friend, FriendRequest } from '../types/friend';
import type { ApiResponse } from '../types/api';

export const friendsApi = {
  sendRequest: (payload: { addresseeId: string }) =>
    unwrap<FriendRequest>(
      apiClient.post<ApiResponse<FriendRequest>>('/friends/requests', payload),
    ),

  incomingRequests: () =>
    unwrap<FriendRequest[]>(apiClient.get<ApiResponse<FriendRequest[]>>('/friends/requests/incoming')),

  outgoingRequests: () =>
    unwrap<FriendRequest[]>(apiClient.get<ApiResponse<FriendRequest[]>>('/friends/requests/outgoing')),

  respondToRequest: (id: string, status: 'ACCEPTED' | 'DECLINED') =>
    unwrap<FriendRequest>(
      apiClient.patch<ApiResponse<FriendRequest>>(`/friends/requests/${id}`, { status }),
    ),

  list: () => unwrap<Friend[]>(apiClient.get<ApiResponse<Friend[]>>('/friends')),

  block: (userId: string) =>
    unwrap<null>(apiClient.post<ApiResponse<null>>(`/friends/block/${userId}`)),

  remove: (userId: string) =>
    unwrap<null>(apiClient.delete<ApiResponse<null>>(`/friends/${userId}`)),
};
