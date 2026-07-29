import { apiClient, unwrap } from './client';
import type {
  Conversation,
  CreateDirectConversationPayload,
  CreateGroupConversationPayload,
  UpdateConversationPayload,
} from '../types/conversation';
import type { ApiResponse } from '../types/api';

export const conversationsApi = {
  createDirect: (payload: CreateDirectConversationPayload) =>
    unwrap<Conversation>(apiClient.post<ApiResponse<Conversation>>('/conversations/direct', payload)),

  createGroup: (payload: CreateGroupConversationPayload) =>
    unwrap<Conversation>(apiClient.post<ApiResponse<Conversation>>('/conversations/group', payload)),

  list: () => unwrap<Conversation[]>(apiClient.get<ApiResponse<Conversation[]>>('/conversations')),

  byId: (id: string) =>
    unwrap<Conversation>(apiClient.get<ApiResponse<Conversation>>(`/conversations/${id}`)),

  update: (id: string, payload: UpdateConversationPayload) =>
    unwrap<Conversation>(apiClient.patch<ApiResponse<Conversation>>(`/conversations/${id}`, payload)),

  addMembers: (id: string, memberIds: string[]) =>
    unwrap<null>(
      apiClient.post<ApiResponse<null>>(`/conversations/${id}/members`, { memberIds }),
    ),

  removeMember: (id: string, userId: string) =>
    unwrap<null>(apiClient.delete<ApiResponse<null>>(`/conversations/${id}/members/${userId}`)),

  leave: (id: string) =>
    unwrap<null>(apiClient.post<ApiResponse<null>>(`/conversations/${id}/leave`)),

  markRead: (id: string, lastMessageId?: string) =>
    unwrap<null>(apiClient.post<ApiResponse<null>>(`/conversations/${id}/read`, { lastMessageId })),

  toggleMute: (id: string) =>
    unwrap<Conversation>(apiClient.patch<ApiResponse<Conversation>>(`/conversations/${id}/mute`)),

  pinned: (id: string) =>
    unwrap<unknown[]>(apiClient.get<ApiResponse<unknown[]>>(`/conversations/${id}/pinned`)),
};
