import { create } from 'zustand';
import type { Conversation, Message, Friend, TypingUpdate, PresenceUpdate } from '../types';
import { api } from '../lib/api';

interface ChatState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Record<string, Message[]>;
  friends: Friend[];
  typingUsers: Record<string, string[]>;
  presenceMap: Record<string, { status: 'online' | 'offline'; lastSeenAt?: string }>;

  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  messageCursors: Record<string, string | undefined>;
  hasMoreMessages: Record<string, boolean>;

  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId: string, loadMore?: boolean) => Promise<void>;
  fetchFriends: () => Promise<void>;
  setCurrentConversation: (conversation: Conversation | null) => void;
  addMessage: (message: Message) => void;
  updateMessage: (message: Message) => void;
  deleteMessage: (conversationId: string, messageId: string) => void;
  updateConversation: (conversation: Conversation) => void;
  addConversation: (conversation: Conversation) => void;
  updateTyping: (data: TypingUpdate) => void;
  updatePresence: (data: PresenceUpdate) => void;
  updateUnreadCount: (conversationId: string, count: number) => void;
  createDirectConversation: (friendId: string) => Promise<Conversation>;
  createGroupConversation: (name: string, memberIds: string[]) => Promise<Conversation>;
  reset: () => void;
}

const initialState = {
  conversations: [] as Conversation[],
  currentConversation: null as Conversation | null,
  messages: {} as Record<string, Message[]>,
  friends: [] as Friend[],
  typingUsers: {} as Record<string, string[]>,
  presenceMap: {} as Record<string, { status: 'online' | 'offline'; lastSeenAt?: string }>,
  isLoadingConversations: false,
  isLoadingMessages: false,
  messageCursors: {} as Record<string, string | undefined>,
  hasMoreMessages: {} as Record<string, boolean>,
};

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
    const { messageCursors } = get();
    const cursor = loadMore ? messageCursors[conversationId] : undefined;
    set({ isLoadingMessages: true });
    try {
      const response = await api.getMessages(conversationId, cursor);
      set((state) => ({
        messages: {
          ...state.messages,
          [conversationId]: loadMore
            ? [...(state.messages[conversationId] || []), ...response.items]
            : response.items,
        },
        messageCursors: { ...state.messageCursors, [conversationId]: response.cursor },
        hasMoreMessages: { ...state.hasMoreMessages, [conversationId]: response.hasMore },
        isLoadingMessages: false,
      }));
    } catch {
      set({ isLoadingMessages: false });
    }
  },

  fetchFriends: async () => {
    try {
      const friends = await api.getFriends();
      set({ friends });
    } catch {
      // swallow
    }
  },

  setCurrentConversation: (conversation) => {
    set({ currentConversation: conversation });
    if (conversation) {
      api.markConversationRead(conversation.id);
      get().updateUnreadCount(conversation.id, 0);
    }
  },

  addMessage: (message) => {
    set((state) => {
      const convMessages = state.messages[message.conversationId] || [];
      if (convMessages.some((m) => m.id === message.id)) return state;

      const updatedConversations = state.conversations.map((conv) => {
        if (conv.id === message.conversationId) {
          return {
            ...conv,
            lastMessage: message,
            updatedAt: message.createdAt,
            unreadCount:
              state.currentConversation?.id === message.conversationId
                ? 0
                : conv.unreadCount + 1,
          };
        }
        return conv;
      });

      updatedConversations.sort((a, b) => {
        const aTime = a.lastMessage?.createdAt || a.createdAt;
        const bTime = b.lastMessage?.createdAt || b.createdAt;
        return new Date(bTime).getTime() - new Date(aTime).getTime();
      });

      return {
        ...state,
        messages: {
          ...state.messages,
          [message.conversationId]: [message, ...convMessages],
        },
        conversations: updatedConversations,
      };
    });
  },

  updateMessage: (message) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [message.conversationId]: (state.messages[message.conversationId] || []).map((m) =>
          m.id === message.id ? message : m,
        ),
      },
    }));
  },

  deleteMessage: (conversationId, messageId) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).map((m) =>
          m.id === messageId ? { ...m, isDeleted: true, content: undefined } : m,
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
    set((state) => ({
      conversations: [conversation, ...state.conversations],
    }));
  },

  updateTyping: (data) => {
    set((state) => {
      const current = state.typingUsers[data.conversationId] || [];
      const updated = data.isTyping
        ? current.includes(data.userId) ? current : [...current, data.userId]
        : current.filter((id) => id !== data.userId);
      return { typingUsers: { ...state.typingUsers, [data.conversationId]: updated } };
    });
  },

  updatePresence: (data) => {
    set((state) => ({
      presenceMap: {
        ...state.presenceMap,
        [data.userId]: { status: data.status, lastSeenAt: data.lastSeenAt },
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

  createDirectConversation: async (friendId) => {
    const conversation = await api.createDirectConversation(friendId);
    get().addConversation(conversation);
    return conversation;
  },

  createGroupConversation: async (name, memberIds) => {
    const conversation = await api.createGroupConversation({ name, memberIds });
    get().addConversation(conversation);
    return conversation;
  },

  reset: () => set(initialState),
}));
