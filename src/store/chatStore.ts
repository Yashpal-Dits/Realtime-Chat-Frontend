import { create } from 'zustand';
import type { Conversation, Message, Friend, TypingUpdate, PresenceUpdate } from '../types';
import { api } from '../lib/api';
import {
  MOCK_CONVERSATIONS,
  MOCK_MESSAGES,
  MOCK_FRIENDS,
  MOCK_CURRENT_USER,
  MOCK_USERS,
  getAutoReply,
  nextMsgId,
} from '../lib/mockData';

const USE_MOCK = true;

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
  sendMockMessage: (conversationId: string, content: string, replyToId?: string) => void;
  editMockMessage: (messageId: string, content: string) => void;
  deleteMockMessage: (messageId: string) => void;
  addMockReaction: (messageId: string, emoji: string) => void;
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

  // ─── FETCH ───────────────────────────────────────────────────────────────

  fetchConversations: async () => {
    set({ isLoadingConversations: true });
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 300));
      set({ conversations: MOCK_CONVERSATIONS, isLoadingConversations: false });
      return;
    }
    try {
      const conversations = await api.getConversations();
      set({ conversations, isLoadingConversations: false });
    } catch {
      set({ isLoadingConversations: false });
    }
  },

  fetchMessages: async (conversationId, loadMore = false) => {
    set({ isLoadingMessages: true });
    if (USE_MOCK) {
      await new Promise((r) => setTimeout(r, 200));
      const mockMsgs = MOCK_MESSAGES[conversationId] || [];

      // Only populate if not already loaded
      if (!get().messages[conversationId] || get().messages[conversationId].length === 0) {
        set((s) => ({
          messages: { ...s.messages, [conversationId]: mockMsgs },
          hasMoreMessages: { ...s.hasMoreMessages, [conversationId]: false },
          isLoadingMessages: false,
        }));
      } else {
        set({ isLoadingMessages: false });
      }
      return;
    }
    const { messageCursors } = get();
    const cursor = loadMore ? messageCursors[conversationId] : undefined;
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
    if (USE_MOCK) {
      // Build initial presence map from friends
      const presMap: Record<string, { status: 'online' | 'offline'; lastSeenAt?: string }> = {};
      MOCK_FRIENDS.forEach((f) => {
        presMap[f.id] = { status: f.status, lastSeenAt: f.lastSeenAt };
      });
      set({ friends: MOCK_FRIENDS, presenceMap: presMap });
      return;
    }
    try {
      const friends = await api.getFriends();
      set({ friends });
    } catch {
      // swallow
    }
  },

  // ─── CURRENT CONVERSATION ───────────────────────────────────────────────

  setCurrentConversation: (conversation) => {
    set({ currentConversation: conversation });
    if (conversation) {
      if (!USE_MOCK) api.markConversationRead(conversation.id);
      get().updateUnreadCount(conversation.id, 0);
    }
  },

  // ─── MESSAGE MUTATIONS ─────────────────────────────────────────────────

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
    if (USE_MOCK) {
      // Check if one already exists
      const existing = get().conversations.find(
        (c) => c.type === 'direct' && c.members.some((m) => m.userId === friendId),
      );
      if (existing) return existing;

      const friend = MOCK_USERS.find((u) => u.id === friendId);
      const conv: Conversation = {
        id: `conv-mock-${Date.now()}`,
        type: 'direct',
        members: [
          { userId: MOCK_CURRENT_USER.id, user: MOCK_CURRENT_USER, role: 'member', joinedAt: new Date().toISOString(), isMuted: false },
          { userId: friendId, user: friend, role: 'member', joinedAt: new Date().toISOString(), isMuted: false },
        ],
        unreadCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      get().addConversation(conv);
      return conv;
    }
    const conversation = await api.createDirectConversation(friendId);
    get().addConversation(conversation);
    return conversation;
  },

  createGroupConversation: async (name, memberIds) => {
    if (USE_MOCK) {
      const members = [
        { userId: MOCK_CURRENT_USER.id, user: MOCK_CURRENT_USER, role: 'owner' as const, joinedAt: new Date().toISOString(), isMuted: false },
        ...memberIds.map((id) => {
          const u = MOCK_USERS.find((x) => x.id === id);
          return { userId: id, user: u, role: 'member' as const, joinedAt: new Date().toISOString(), isMuted: false };
        }),
      ];
      const conv: Conversation = {
        id: `conv-mock-${Date.now()}`,
        type: 'group',
        name,
        members,
        unreadCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      get().addConversation(conv);
      return conv;
    }
    const conversation = await api.createGroupConversation({ name, memberIds });
    get().addConversation(conversation);
    return conversation;
  },

  // ═══════════════════════════════════════════════════════════════════════════
  //  MOCK-ONLY ACTIONS  (used by ChatArea when USE_MOCK = true)
  // ═══════════════════════════════════════════════════════════════════════════

  sendMockMessage: (conversationId, content, replyToId) => {
    const replyToMessage = replyToId
      ? (get().messages[conversationId] || []).find((m) => m.id === replyToId)
      : undefined;

    const myMsg: Message = {
      id: nextMsgId(),
      conversationId,
      senderId: MOCK_CURRENT_USER.id,
      sender: MOCK_CURRENT_USER,
      type: 'text',
      content,
      replyTo: replyToId,
      replyToMessage,
      reactions: [],
      isPinned: false,
      isEdited: false,
      isDeleted: false,
      readBy: [MOCK_CURRENT_USER.id],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    get().addMessage(myMsg);

    // ── Simulate the other person replying ──────────────────────────────
    const conv = get().conversations.find((c) => c.id === conversationId);
    if (!conv) return;

    const otherMembers = conv.members.filter((m) => m.userId !== MOCK_CURRENT_USER.id);
    if (otherMembers.length === 0) return;

    const replier = otherMembers[Math.floor(Math.random() * otherMembers.length)];

    // typing indicator ON after ~1s
    setTimeout(() => {
      get().updateTyping({ conversationId, userId: replier.userId, isTyping: true });
    }, 800 + Math.random() * 600);

    // typing indicator OFF + reply arrives after 2-4 s
    const delay = 2000 + Math.random() * 2000;
    setTimeout(() => {
      get().updateTyping({ conversationId, userId: replier.userId, isTyping: false });

      const replyUser = MOCK_USERS.find((u) => u.id === replier.userId);
      const replyMsg: Message = {
        id: nextMsgId(),
        conversationId,
        senderId: replier.userId,
        sender: replyUser,
        type: 'text',
        content: getAutoReply(replier.userId),
        reactions: [],
        isPinned: false,
        isEdited: false,
        isDeleted: false,
        readBy: [replier.userId],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      get().addMessage(replyMsg);
    }, delay);
  },

  editMockMessage: (messageId, content) => {
    set((state) => {
      const updated = { ...state.messages };
      for (const convId in updated) {
        updated[convId] = updated[convId].map((m) =>
          m.id === messageId ? { ...m, content, isEdited: true, updatedAt: new Date().toISOString() } : m,
        );
      }
      return { messages: updated };
    });
  },

  deleteMockMessage: (messageId) => {
    set((state) => {
      const updated = { ...state.messages };
      for (const convId in updated) {
        updated[convId] = updated[convId].map((m) =>
          m.id === messageId ? { ...m, isDeleted: true, content: undefined, updatedAt: new Date().toISOString() } : m,
        );
      }
      return { messages: updated };
    });
  },

  addMockReaction: (messageId, emoji) => {
    set((state) => {
      const updated = { ...state.messages };
      for (const convId in updated) {
        updated[convId] = updated[convId].map((m) => {
          if (m.id !== messageId) return m;
          const existing = m.reactions.find(
            (r) => r.emoji === emoji && r.userId === MOCK_CURRENT_USER.id,
          );
          if (existing) {
            // remove it (toggle)
            return { ...m, reactions: m.reactions.filter((r) => r !== existing) };
          }
          return {
            ...m,
            reactions: [
              ...m.reactions,
              { emoji, userId: MOCK_CURRENT_USER.id, createdAt: new Date().toISOString() },
            ],
          };
        });
      }
      return { messages: updated };
    });
  },

  reset: () => set(initialState),
}));
