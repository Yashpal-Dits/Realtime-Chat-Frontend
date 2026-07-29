import { apiClient, unwrap } from './client';
import type {
  AiGeneratePayload,
  AiGenerateResult,
  AiQuota,
  AiSummary,
  ModeratePayload,
  ModerateResult,
  SmartReply,
  TranslatePayload,
} from '../types/ai';
import type { ApiResponse } from '../types/api';

export const aiApi = {
  generate: (payload: AiGeneratePayload) =>
    unwrap<AiGenerateResult | AiGenerateResult[]>(
      apiClient.post<ApiResponse<AiGenerateResult | AiGenerateResult[]>>('/ai/generate', payload),
    ),

  quota: () => unwrap<AiQuota>(apiClient.get<ApiResponse<AiQuota>>('/ai/quota')),

  moderate: (payload: ModeratePayload) =>
    unwrap<ModerateResult>(apiClient.post<ApiResponse<ModerateResult>>('/ai/moderate', payload)),

  smartReplies: (conversationId: string) =>
    unwrap<SmartReply[]>(
      apiClient.get<ApiResponse<SmartReply[]>>(`/conversations/${conversationId}/smart-replies`),
    ),

  summary: (conversationId: string) =>
    unwrap<AiSummary>(
      apiClient.get<ApiResponse<AiSummary>>(`/conversations/${conversationId}/ai-summary`),
    ),

  translate: (messageId: string, payload: TranslatePayload) =>
    unwrap<{ translated: string }>(
      apiClient.post<ApiResponse<{ translated: string }>>(
        `/messages/${messageId}/translate`,
        payload,
      ),
    ),
};
