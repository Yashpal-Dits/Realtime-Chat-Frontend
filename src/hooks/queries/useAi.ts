import { useQuery } from '@tanstack/react-query';
import { aiApi } from '@/api/ai';
import { queryKeys } from '@/lib/constant';

export function useAiQuota() {
  return useQuery({
    queryKey: queryKeys.ai.quota,
    queryFn: () => aiApi.quota(),
  });
}

export function useSmartReplies(conversationId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.conversations.smartReplies(conversationId ?? ''),
    queryFn: () => aiApi.smartReplies(conversationId!),
    enabled: Boolean(conversationId),
  });
}

export function useAiSummary(conversationId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.conversations.aiSummary(conversationId ?? ''),
    queryFn: () => aiApi.summary(conversationId!),
    enabled: Boolean(conversationId),
  });
}
