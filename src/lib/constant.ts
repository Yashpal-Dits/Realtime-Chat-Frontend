import type { QueryKey } from '@tanstack/react-query';

/** Centralized TanStack Query keys to keep caches consistent across the app. */
export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as QueryKey,
  },
  users: {
    search: (q: string) => ['users', 'search', q] as QueryKey,
    me: ['users', 'me'] as QueryKey,
    byId: (id: string) => ['users', id] as QueryKey,
    lastSeen: (id: string) => ['users', id, 'last-seen'] as QueryKey,
  },
  friends: {
    list: ['friends'] as QueryKey,
    incoming: ['friends', 'requests', 'incoming'] as QueryKey,
    outgoing: ['friends', 'requests', 'outgoing'] as QueryKey,
  },
  conversations: {
    list: ['conversations'] as QueryKey,
    byId: (id: string) => ['conversations', id] as QueryKey,
    pinned: (id: string) => ['conversations', id, 'pinned'] as QueryKey,
    smartReplies: (id: string) => ['conversations', id, 'smart-replies'] as QueryKey,
    aiSummary: (id: string) => ['conversations', id, 'ai-summary'] as QueryKey,
  },
  messages: {
    byConversation: (conversationId: string) =>
      ['messages', 'conversation', conversationId] as QueryKey,
    readBy: (id: string) => ['messages', id, 'read-by'] as QueryKey,
  },
  bookmarks: {
    list: ['bookmarks'] as QueryKey,
  },
  ai: {
    quota: ['ai', 'quota'] as QueryKey,
  },
} as const;

/** Default page size for cursor-paginated message history. */
export const MESSAGE_PAGE_SIZE = 30;
