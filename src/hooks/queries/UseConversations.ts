import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { conversationsApi } from '@/api/conversation';
import { messagesApi } from '@/api/messages';
import { queryKeys, MESSAGE_PAGE_SIZE } from '@/lib/constant';
import type { Conversation } from '@/types/conversation';
import type { Message } from '@/types/message';

export function useConversations() {
  return useQuery({
    queryKey: queryKeys.conversations.list,
    queryFn: () => conversationsApi.list(),
  });
}

export function useConversation(id: string | undefined) {
  return useQuery({
    queryKey: queryKeys.conversations.byId(id ?? ''),
    queryFn: () => conversationsApi.byId(id!),
    enabled: Boolean(id),
  });
}

export function useMessages(conversationId: string | undefined) {
  return useInfiniteQuery({
    queryKey: queryKeys.messages.byConversation(conversationId ?? ''),
    queryFn: ({ pageParam }) =>
      messagesApi.list(conversationId!, {
        cursor: pageParam as string | undefined,
        limit: MESSAGE_PAGE_SIZE,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(conversationId),
  });
}

export function useMarkConversationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, lastMessageId }: { id: string; lastMessageId?: string }) =>
      conversationsApi.markRead(id, lastMessageId),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.conversations.list });
      qc.invalidateQueries({ queryKey: queryKeys.conversations.byId(id) });
    },
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: Parameters<typeof messagesApi.send>[0]) => messagesApi.send(vars),
    onSuccess: (message: Message) => {
      qc.invalidateQueries({
        queryKey: queryKeys.messages.byConversation(message.conversationId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.conversations.list });
    },
  });
}

export function useCreateDirectConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (friendId: string) => conversationsApi.createDirect({ friendId }),
    onSuccess: (conversation: Conversation) => {
      qc.invalidateQueries({ queryKey: queryKeys.conversations.list });
      return conversation;
    },
  });
}
