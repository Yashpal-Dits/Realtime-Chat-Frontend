import { create } from 'zustand';
import type {
  Conversation,
  Message,
  MessageStatus,
  PresenceUpdate,
  TypingUpdate,
  User,
} from '../types';
import { api } from '../lib/api';

/**
 * Message store for Pulse chat.
 *
 * Outgoing message lifecycle:
 *   1. User hits send → addOptimisticMessage (status='sending', id=`tmp_...`).
 *      UI shows single grey clock.
 *   2. Socket ack returns server message with same tempId → confirmMessage
 *      replaces the placeholder's id/timestamps, sets status='sent'. UI shows
 *      single grey tick (message made it to the server, but recipient isn't
 *      online yet / hasn't received it).
 *   3. Recipient's client receives the message and sends a `message:delivered`
 *      receipt → markDelivered bumps status to 'delivered'. UI shows double
 *      grey ticks.
 *   4. Recipient opens the conversation → their client sends `conversation:read`
 *      with lastReadMessageId → markReadByUser bumps status to 'read'. UI
 *      shows double blue ticks.
 *
 * Incoming messages (from others) always enter at status 'sent' (we don't
 * render ticks for them — ticks only appear on the sender's own messages).
 */

interface ChatState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Record<string, Message[]>;
  friends: User[];
  typingUsers: Record<string, string[]>;
  presenceMap: Record<string, { status: 'online' | 'offline'; lastSeenAt?: string | null }>;
  bookmarks: Message[];
  pinnedMessages: Record<string, Message[]>;
  searchQuery: string;
  showSearch: boolean;
  searchResults: Message[];
  isSearching: boolean;
  showInfo: boolean;
  showPinned: boolean;

  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  messageCursors: Record<string, string | null>;
  hasMoreMessages: Record<string, boolean>;

  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId: string, loadMore?: boolean) => Promise<void>;
  fetchFriends: () => Promise<void>;
  fetchPresenceForIds: (userIds: string[]) => Promise<void>;
  fetchPresenceForFriends: () => Promise<void>;
  setCurrentConversation: (conversation: Conversation | null) => void;
  /** Add a confirmed message (from server or history). */
  addMessage: (message: Message, opts?: { isActiveConv?: boolean }) => void;
  /** Insert an optimistic (pending) message. Returns tempId. */
  addOptimisticMessage: (message: Message) => string;
  /** Replace the optimistic placeholder with the server-confirmed message. */
  confirmMessage: (tempId: string, message: Message) => void;
  /** Mark a pending message as failed to send. */
  markFailed: (tempId: string) => void;
  updateMessage: (message: Message) => void;
  deleteMessage: (data: { messageId: string; conversationId: string }) => void;
  updateReactions: (data: { messageId: string; conversationId: string; reactions: Message['reactions'] }) => void;
  updateConversation: (conversation: Conversation) => void;
  addConversation: (conversation: Conversation) => void;
  upsertConversation: (conversation: Conversation) => void;
  updateTyping: (data: TypingUpdate) => void;
  updatePresence: (data: PresenceUpdate) => void;
  updateUnreadCount: (conversationId: string, count: number) => void;
  markDelivered: (conversationId: string, fromUserId: string, messageIds: string[], myId: string) => void;
  markReadByUser: (conversationId: string, fromUserId: string, lastReadMessageId: string | null, myId: string) => void;
  createDirectConversation: (friendId: string) => Promise<Conversation>;
  createGroupConversation: (name: string, memberIds: string[], description?: string) => Promise<Conversation>;
  toggleMute: (id: string) => Promise<void>;
  togglePinMessage: (messageId: string, conversationId: string) => Promise<void>;
  toggleBookmarkMessage: (messageId: string) => Promise<void>;
  fetchBookmarks: () => Promise<void>;
  fetchPinned: (conversationId: string) => Promise<void>;
  searchMessages: (conversationId: string, q: string) => Promise<void>;
  setSearchQuery: (q: string) => void;
  setShowSearch: (v: boolean) => void;
  setShowInfo: (v: boolean) => void;
  setShowPinned: (v: boolean) => void;
  reset: () => void;
}

const initialState = {
  conversations: [] as Conversation[],
  currentConversation: null as Conversation | null,
  messages: {} as Record<string, Message[]>,
  friends: [] as User[],
  typingUsers: {} as Record<string, string[]>,
  presenceMap: {} as Record<string, { status: 'online' | 'offline'; lastSeenAt?: string | null }>,
  bookmarks: [] as Message[],
  pinnedMessages: {} as Record<string, Message[]>,
  searchQuery: '',
  showSearch: false,
  searchResults: [] as Message[],
  isSearching: false,
  showInfo: false,
  showPinned: false,
  isLoadingConversations: false,
  isLoadingMessages: false,
  messageCursors: {} as Record<string, string | null>,
  hasMoreMessages: {} as Record<string, boolean>,
};

/** Bump aggregate status forward (never backward). */
function advance(current: MessageStatus | undefined, next: MessageStatus): MessageStatus {
  const order: MessageStatus[] = ['sending', 'sent', 'delivered', 'read'];
  const a = order.indexOf(current ?? 'sending');
  const b = order.indexOf(next);
  return order[Math.max(a, b)];
}

/** UUIDv7 strings are time-ordered lexicographically, so a >= b means a at/after b. */
function idAtOrAfter(a: string, b: string): boolean {
  // optimistic IDs (tmp_...) are "newer" than any real server id
  if (a.startsWith('tmp_')) return true;
  if (b.startsWith('tmp_')) return false;
  return a >= b;
}

import type { LastMessagePreview } from '../types';

function messagePreview(message: Message): LastMessagePreview {
  let preview = '';
  switch (message.type) {
    case 'TEXT': preview = message.content?.slice(0, 100) || ''; break;
    case 'IMAGE': preview = '📷 Photo'; break;
    case 'VOICE': preview = '🎤 Voice message'; break;
    case 'VIDEO': preview = '🎬 Video'; break;
    default: preview = '📎 Attachment';
  }
  return {
    messageId: message.id,
    senderId: message.sender?.id || '',
    type: message.type,
    preview,
    createdAt: message.createdAt,
  };
}

export const useChatStore = create<ChatState>()((set, get) => ({
  ...initialState,

  fetchConversations: async () => {
    set({ isLoadingConversations: true });
    try {
      const conversations = await api.getConversations();
      set({ conversations, isLoadingConversations: false });
    } catch {
      set({ isLoadingConversations: false });
    }
  },

  fetchMessages: async (conversationId, loadMore = false) => {
    const { messageCursors, messages, hasMoreMessages } = get();
    if (!loadMore && messages[conversationId]?.length && hasMoreMessages[conversationId] !== undefined) return;
    const cursor = loadMore ? messageCursors[conversationId] : undefined;
    set({ isLoadingMessages: true });
    try {
      const response = await api.getMessages(conversationId, cursor ?? null);
      set((state) => {
        const existing = state.messages[conversationId] || [];
        let merged: Message[];
        if (loadMore) {
          const existingIds = new Set(existing.map((m) => m.id));
          const newItems = response.items.filter((m) => !existingIds.has(m.id));
          merged = [...existing, ...newItems];
        } else {
          const fetchedIds = new Set(response.items.map((m) => m.id));
          // Keep optimistic (pending) messages that haven't been confirmed yet.
          const newerRealtime = existing.filter(
            (m) => !fetchedIds.has(m.id) && (m.pending || (m.tempId && m.id.startsWith('tmp_'))),
          );
          merged = [...newerRealtime, ...response.items];
        }
        return {
          messages: { ...state.messages, [conversationId]: merged },
          messageCursors: { ...state.messageCursors, [conversationId]: response.nextCursor },
          hasMoreMessages: { ...state.hasMoreMessages, [conversationId]: response.hasMore },
          isLoadingMessages: false,
        };
      });
    } catch {
      set({ isLoadingMessages: false });
    }
  },

  fetchFriends: async () => {
    try {
      const friends = await api.getFriends();
      set({ friends });
    } catch {
      /* swallow */
    }
  },

  fetchPresenceForIds: async (userIds) => {
    if (!userIds.length) return;
    const { presenceMap } = get();
    const updates: Record<string, { status: 'online' | 'offline'; lastSeenAt?: string | null }> = { ...presenceMap };
    const uniq = Array.from(new Set(userIds)).slice(0, 100);
    await Promise.all(
      uniq.map(async (id) => {
        try {
          const p = await api.getUserPresence(id);
          updates[id] = { status: p.status as 'online' | 'offline', lastSeenAt: p.lastSeenAt };
        } catch {
          /* ignore */
        }
      }),
    );
    set({ presenceMap: updates });
  },

  fetchPresenceForFriends: async () => {
    await get().fetchPresenceForIds(get().friends.map((f) => f.id));
  },

  setCurrentConversation: (conversation) => {
    const prev = get().currentConversation;
    set({ currentConversation: conversation, showInfo: false, showPinned: false, showSearch: false });
    if (conversation && prev?.id !== conversation.id) {
      // Reset unread immediately (we are viewing this convo now). The server
      // will be told to advance the read cursor via ChatPage which also
      // fires the read-receipt socket event.
      get().updateUnreadCount(conversation.id, 0);
      get().fetchMessages(conversation.id);
    }
  },

  addOptimisticMessage: (message) => {
    const tempId = message.id || `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const pending: Message = {
      ...message,
      id: tempId,
      tempId,
      pending: true,
      status: 'sending',
      failed: false,
      createdAt: message.createdAt || new Date().toISOString(),
    };
    set((state) => ({
      messages: {
        ...state.messages,
        [message.conversationId]: [pending, ...(state.messages[message.conversationId] || [])],
      },
    }));
    return tempId;
  },

  confirmMessage: (tempId, message) => {
    set((state) => {
      const convId = message.conversationId;
      const list = state.messages[convId] || [];
      let found = false;
      const next: Message[] = list.map((m) => {
        if (m.tempId === tempId || m.id === tempId) {
          found = true;
          // Replace optimistic placeholder with the server-confirmed message
          // but keep `status: 'sent'` until delivered/read receipts come in.
          return { ...message, pending: false, status: 'sent', tempId: undefined, failed: false };
        }
        return m;
      });
      if (!found) {
        // The placeholder was evicted (e.g. history reload); just prepend
        // the server message (dedupe by id).
        if (!next.some((m) => m.id === message.id)) {
          next.unshift({ ...message, status: 'sent', pending: false });
        }
      }
      return {
        messages: { ...state.messages, [convId]: next },
        conversations: bumpConversationsLastMessage(state.conversations, message, (window as any).__pulseMe as string | undefined, state.currentConversation?.id),
      };
    });
  },

  markFailed: (tempId) => {
    set((state) => {
      const newMsgs: Record<string, Message[]> = {};
      for (const [cid, msgs] of Object.entries(state.messages)) {
        newMsgs[cid] = msgs.map((m) =>
          m.tempId === tempId || m.id === tempId
            ? { ...m, failed: true, pending: false, status: 'sent' as const }
            : m,
        );
      }
      return { messages: newMsgs };
    });
  },

  addMessage: (message, opts) => {
    set((state) => {
      const convMessages = state.messages[message.conversationId] || [];
      // Skip if we already have this message (by server id).
      if (convMessages.some((m) => m.id === message.id)) return state;
      // If there's an optimistic placeholder with matching tempId, replace
      // it instead of inserting a new row.
      const rawMsg = message as Message & { tempId?: string };
      let replaced = false;
      let mergedList: Message[];
      if (rawMsg.tempId) {
        mergedList = convMessages.map((m) => {
          if (m.tempId === rawMsg.tempId) {
            replaced = true;
            return { ...message, pending: false, status: 'sent', tempId: undefined, failed: false };
          }
          return m;
        });
        if (!replaced) mergedList = [{ ...message, status: message.status ?? 'sent' }, ...convMessages];
      } else {
        mergedList = [{ ...message, status: message.status ?? 'sent' }, ...convMessages];
      }
      return {
        messages: { ...state.messages, [message.conversationId]: mergedList },
        conversations: bumpConversationsLastMessage(state.conversations, message, (window as any).__pulseMe as string | undefined, opts?.isActiveConv ? state.currentConversation?.id : undefined),
      };
    });
  },

  updateMessage: (message) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [message.conversationId]: (state.messages[message.conversationId] || []).map((m) =>
          m.id === message.id ? { ...m, ...message } : m,
        ),
      },
      pinnedMessages: {
        ...state.pinnedMessages,
        [message.conversationId]: (state.pinnedMessages[message.conversationId] || []).map((m) =>
          m.id === message.id ? { ...m, ...message } : m,
        ),
      },
      bookmarks: state.bookmarks.map((m) => (m.id === message.id ? { ...m, ...message } : m)),
    }));
  },

  deleteMessage: ({ messageId, conversationId }) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).map((m) =>
          m.id === messageId ? { ...m, isDeleted: true, content: null, media: null } : m,
        ),
      },
    }));
  },

  updateReactions: ({ messageId, conversationId, reactions }) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).map((m) =>
          m.id === messageId ? { ...m, reactions } : m,
        ),
      },
    }));
  },

  updateConversation: (conversation) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversation.id ? { ...c, ...conversation } : c,
      ),
      currentConversation:
        state.currentConversation?.id === conversation.id
          ? { ...state.currentConversation, ...conversation }
          : state.currentConversation,
    }));
  },

  addConversation: (conversation) => {
    set((state) => {
      if (state.conversations.some((c) => c.id === conversation.id)) return state;
      return { conversations: [conversation, ...state.conversations] };
    });
  },

  upsertConversation: (conversation) => {
    set((state) => {
      const exists = state.conversations.some((c) => c.id === conversation.id);
      if (exists) {
        return {
          conversations: state.conversations.map((c) =>
            c.id === conversation.id ? { ...c, ...conversation } : c,
          ),
        };
      }
      return { conversations: [conversation, ...state.conversations] };
    });
  },

  updateTyping: (data) => {
    set((state) => {
      const current = state.typingUsers[data.conversationId] || [];
      const updated = data.isTyping
        ? current.includes(data.userId)
          ? current
          : [...current, data.userId]
        : current.filter((id) => id !== data.userId);
      return { typingUsers: { ...state.typingUsers, [data.conversationId]: updated } };
    });
  },

  updatePresence: (data) => {
    set((state) => ({
      presenceMap: {
        ...state.presenceMap,
        [data.userId]: { status: data.status, lastSeenAt: data.lastSeenAt ?? null },
      },
    }));
  },

  updateUnreadCount: (conversationId, count) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: count } : c,
      ),
    }));
  },

  markDelivered: (conversationId, _fromUserId, messageIds, myId) => {
    // `fromUserId` is the person confirming delivery (the recipient of
    // my outgoing messages). Mark the specified message ids as delivered
    // (and any earlier outgoing ones — delivery is sequential, so if
    // message N was delivered, N-1 definitely was too).
    set((state) => {
      const list = state.messages[conversationId] || [];
      const idSet = new Set(messageIds);
      // UUIDv7 is time-ordered; take the newest delivered id as the high-water mark.
      const newestDelivered = messageIds.reduce<string | null>(
        (max, id) => (max === null || id > max ? id : max),
        null,
      );
      const updated = list.map((m) => {
        if (m.sender?.id !== myId || m.pending || m.id.startsWith('tmp_')) return m;
        if (idSet.has(m.id) || (newestDelivered && m.id <= newestDelivered)) {
          return { ...m, status: advance(m.status, 'delivered') as MessageStatus };
        }
        return m;
      });
      return { messages: { ...state.messages, [conversationId]: updated } };
    });
  },

  markReadByUser: (conversationId, fromUserId, lastReadMessageId, myId) => {
    // `fromUserId` (the other party) has read up to `lastReadMessageId`. Any
    // of MY messages at or before that id now show blue double ticks.
    set((state) => {
      if (!lastReadMessageId) return state;
      const list = state.messages[conversationId] || [];
      const updated = list.map((m) => {
        if (m.sender?.id === myId && !m.pending && idAtOrAfter(lastReadMessageId, m.id)) {
          return { ...m, status: advance(m.status, 'read') as MessageStatus };
        }
        void fromUserId;
        return m;
      });
      return { messages: { ...state.messages, [conversationId]: updated } };
    });
  },

  createDirectConversation: async (friendId) => {
    const conversation = await api.createDirectConversation(friendId);
    get().addConversation(conversation);
    return conversation;
  },

  createGroupConversation: async (name, memberIds, description) => {
    const conversation = await api.createGroupConversation({ name, memberIds, description });
    get().addConversation(conversation);
    return conversation;
  },

  toggleMute: async (id) => {
    const { muted } = await api.toggleMute(id);
    set((state) => ({
      conversations: state.conversations.map((c) => (c.id === id ? { ...c, muted } : c)),
      currentConversation:
        state.currentConversation?.id === id ? { ...state.currentConversation, muted } : state.currentConversation,
    }));
  },

  togglePinMessage: async (messageId, conversationId) => {
    const updated = await api.togglePin(messageId);
    get().updateMessage(updated);
    get().fetchPinned(conversationId);
  },

  toggleBookmarkMessage: async (messageId) => {
    const updated = await api.toggleBookmark(messageId);
    get().updateMessage(updated);
    get().fetchBookmarks();
  },

  fetchBookmarks: async () => {
    try {
      const bookmarks = await api.getBookmarks();
      set({ bookmarks });
    } catch {
      /* */
    }
  },

  fetchPinned: async (conversationId) => {
    try {
      const pinned = await api.getPinnedMessages(conversationId);
      set((state) => ({ pinnedMessages: { ...state.pinnedMessages, [conversationId]: pinned } }));
    } catch {
      /* */
    }
  },

  searchMessages: async (conversationId, q) => {
    if (!q.trim()) {
      set({ searchResults: [], isSearching: false });
      return;
    }
    set({ isSearching: true });
    try {
      const results = await api.searchMessages(conversationId, q);
      set({ searchResults: results, isSearching: false });
    } catch {
      set({ isSearching: false });
    }
  },

  setSearchQuery: (q) => set({ searchQuery: q }),
  setShowSearch: (v) => set({ showSearch: v, searchResults: [], searchQuery: '' }),
  setShowInfo: (v) => set({ showInfo: v }),
  setShowPinned: (v) => set({ showPinned: v }),

  reset: () => set(initialState),
}));

/** Keep the conversation list's lastMessage/updatedAt/unreadCount in sync. */
function bumpConversationsLastMessage(
  conversations: Conversation[],
  message: Message,
  meId?: string,
  activeConvId?: string,
): Conversation[] {
  const isMine = message.sender?.id === meId;
  const isActive = activeConvId === message.conversationId;
  const updated = conversations.map((conv) => {
    if (conv.id !== message.conversationId) return conv;
    const unread = isActive || isMine ? conv.unreadCount : (conv.unreadCount || 0) + 1;
    return {
      ...conv,
      lastMessage: messagePreview(message) as any,
      updatedAt: message.createdAt,
      unreadCount: unread,
    };
  });
  updated.sort((a, b) => {
    const aTime = a.lastMessage?.createdAt || a.updatedAt;
    const bTime = b.lastMessage?.createdAt || b.updatedAt;
    return new Date(bTime).getTime() - new Date(aTime).getTime();
  });
  return updated;
}
