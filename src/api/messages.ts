import { apiClient, unwrap } from './client';
import type { Message, ReactionPayload, SendMessagePayload } from '../types/message';
import type { Paginated, ApiResponse } from '../types/api';

export const messagesApi = {
  send: (payload: SendMessagePayload) =>
    unwrap<Message>(
      apiClient.post<ApiResponse<Message>>(
        `/conversations/${payload.conversationId}/messages`,
        payload,
      ),
    ),

  list: (conversationId: string, params: { cursor?: string; limit?: number }) =>
    unwrap<Paginated<Message>>(
      apiClient.get<ApiResponse<Paginated<Message>>>(
        `/conversations/${conversationId}/messages`,
        { params },
      ),
    ),

  edit: (id: string, content: string) =>
    unwrap<Message>(apiClient.patch<ApiResponse<Message>>(`/messages/${id}`, { content })),

  remove: (id: string) => unwrap<null>(apiClient.delete<ApiResponse<null>>(`/messages/${id}`)),

  addReaction: (payload: ReactionPayload) =>
    unwrap<null>(
      apiClient.post<ApiResponse<null>>(`/messages/${payload.messageId}/reactions`, {
        emoji: payload.emoji,
      }),
    ),

  removeReaction: (payload: ReactionPayload) =>
    unwrap<null>(
      apiClient.delete<ApiResponse<null>>(`/messages/${payload.messageId}/reactions`, {
        data: { emoji: payload.emoji },
      }),
    ),

  readBy: (id: string) =>
    unwrap<{ users: string[] }>(
      apiClient.get<ApiResponse<{ users: string[] }>>(`/messages/${id}/read-by`),
    ),

  pin: (id: string) =>
    unwrap<Message>(apiClient.post<ApiResponse<Message>>(`/messages/${id}/pin`)),

  bookmarks: () => unwrap<Message[]>(apiClient.get<ApiResponse<Message[]>>('/bookmarks')),

  search: (params: { conversationId?: string; q: string }) =>
    unwrap<Message[]>(apiClient.get<ApiResponse<Message[]>>('/search/messages', { params })),
};
