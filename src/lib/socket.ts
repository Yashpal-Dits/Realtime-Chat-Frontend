import { io, Socket } from 'socket.io-client';
import type { Message, PresenceUpdate, TypingUpdate, CallSignal, Conversation } from '../types';

// @ts-ignore - Vite env
const SOCKET_URL = (import.meta.env?.VITE_SOCKET_URL as string) || 'http://localhost:4000';

// WebSocket Event Names (from backend)
export const WS_CLIENT_EVENT = {
  MESSAGE_SEND: 'message:send',
  MESSAGE_EDIT: 'message:edit',
  MESSAGE_DELETE: 'message:delete',
  REACTION_ADD: 'reaction:add',
  REACTION_REMOVE: 'reaction:remove',
  CONVERSATION_READ: 'conversation:read',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  CALL_OFFER: 'call:offer',
  CALL_ANSWER: 'call:answer',
  CALL_ICE: 'call:ice',
  CALL_END: 'call:end',
} as const;

export const WS_SERVER_EVENT = {
  NEW_MESSAGE: 'message:new',
  MESSAGE_UPDATED: 'message:updated',
  MESSAGE_DELETED: 'message:deleted',
  REACTION_UPDATED: 'reaction:updated',
  TYPING_UPDATE: 'typing:update',
  PRESENCE_UPDATE: 'presence:update',
  UNREAD_UPDATE: 'unread:update',
  CONVERSATION_CREATED: 'conversation:created',
  CONVERSATION_UPDATED: 'conversation:updated',
  MEMBER_ADDED: 'member:added',
  MEMBER_REMOVED: 'member:removed',
  CALL_INCOMING: 'call:incoming',
  CALL_ANSWER: 'call:answer',
  CALL_ICE: 'call:ice',
  CALL_ENDED: 'call:ended',
  ERROR: 'error',
} as const;

export interface SocketEventHandlers {
  onNewMessage?: (message: Message) => void;
  onMessageUpdated?: (message: Message) => void;
  onMessageDeleted?: (data: { messageId: string; conversationId: string }) => void;
  onReactionUpdated?: (data: { messageId: string; reactions: Message['reactions'] }) => void;
  onTypingUpdate?: (data: TypingUpdate) => void;
  onPresenceUpdate?: (data: PresenceUpdate) => void;
  onUnreadUpdate?: (data: { conversationId: string; unreadCount: number }) => void;
  onConversationCreated?: (conversation: Conversation) => void;
  onConversationUpdated?: (conversation: Conversation) => void;
  onCallIncoming?: (signal: CallSignal) => void;
  onCallAnswer?: (signal: CallSignal) => void;
  onCallIce?: (signal: CallSignal) => void;
  onCallEnded?: (data: { conversationId: string; from: string }) => void;
  onError?: (error: { message: string }) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

class SocketManager {
  private socket: Socket | null = null;
  private handlers: SocketEventHandlers = {};
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(token: string, handlers: SocketEventHandlers = {}) {
    if (this.socket?.connected) {
      this.disconnect();
    }

    this.handlers = handlers;

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: 1000,
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      this.reconnectAttempts = 0;
      this.handlers.onConnect?.();
    });

    this.socket.on('disconnect', () => {
      this.handlers.onDisconnect?.();
    });

    this.socket.on('connect_error', () => {
      this.reconnectAttempts++;
    });

    // Message events
    this.socket.on(WS_SERVER_EVENT.NEW_MESSAGE, (message: Message) => {
      this.handlers.onNewMessage?.(message);
    });

    this.socket.on(WS_SERVER_EVENT.MESSAGE_UPDATED, (message: Message) => {
      this.handlers.onMessageUpdated?.(message);
    });

    this.socket.on(WS_SERVER_EVENT.MESSAGE_DELETED, (data: { messageId: string; conversationId: string }) => {
      this.handlers.onMessageDeleted?.(data);
    });

    this.socket.on(WS_SERVER_EVENT.REACTION_UPDATED, (data: { messageId: string; reactions: Message['reactions'] }) => {
      this.handlers.onReactionUpdated?.(data);
    });

    // Typing events
    this.socket.on(WS_SERVER_EVENT.TYPING_UPDATE, (data: TypingUpdate) => {
      this.handlers.onTypingUpdate?.(data);
    });

    // Presence events
    this.socket.on(WS_SERVER_EVENT.PRESENCE_UPDATE, (data: PresenceUpdate) => {
      this.handlers.onPresenceUpdate?.(data);
    });

    // Conversation events
    this.socket.on(WS_SERVER_EVENT.UNREAD_UPDATE, (data: { conversationId: string; unreadCount: number }) => {
      this.handlers.onUnreadUpdate?.(data);
    });

    this.socket.on(WS_SERVER_EVENT.CONVERSATION_CREATED, (conversation: Conversation) => {
      this.handlers.onConversationCreated?.(conversation);
    });

    this.socket.on(WS_SERVER_EVENT.CONVERSATION_UPDATED, (conversation: Conversation) => {
      this.handlers.onConversationUpdated?.(conversation);
    });

    // Call events
    this.socket.on(WS_SERVER_EVENT.CALL_INCOMING, (signal: CallSignal) => {
      this.handlers.onCallIncoming?.(signal);
    });

    this.socket.on(WS_SERVER_EVENT.CALL_ANSWER, (signal: CallSignal) => {
      this.handlers.onCallAnswer?.(signal);
    });

    this.socket.on(WS_SERVER_EVENT.CALL_ICE, (signal: CallSignal) => {
      this.handlers.onCallIce?.(signal);
    });

    this.socket.on(WS_SERVER_EVENT.CALL_ENDED, (data: { conversationId: string; from: string }) => {
      this.handlers.onCallEnded?.(data);
    });

    // Error events
    this.socket.on(WS_SERVER_EVENT.ERROR, (error: { message: string }) => {
      this.handlers.onError?.(error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // EMIT METHODS
  // ═══════════════════════════════════════════════════════════════════════════

  sendMessage(conversationId: string, content: string, type = 'text', replyTo?: string) {
    this.socket?.emit(WS_CLIENT_EVENT.MESSAGE_SEND, {
      conversationId,
      type,
      content,
      replyTo,
    });
  }

  editMessage(messageId: string, content: string) {
    this.socket?.emit(WS_CLIENT_EVENT.MESSAGE_EDIT, { messageId, content });
  }

  deleteMessage(messageId: string) {
    this.socket?.emit(WS_CLIENT_EVENT.MESSAGE_DELETE, { messageId });
  }

  addReaction(messageId: string, emoji: string) {
    this.socket?.emit(WS_CLIENT_EVENT.REACTION_ADD, { messageId, emoji });
  }

  removeReaction(messageId: string, emoji: string) {
    this.socket?.emit(WS_CLIENT_EVENT.REACTION_REMOVE, { messageId, emoji });
  }

  markConversationRead(conversationId: string, lastMessageId?: string) {
    this.socket?.emit(WS_CLIENT_EVENT.CONVERSATION_READ, { conversationId, lastMessageId });
  }

  startTyping(conversationId: string) {
    this.socket?.emit(WS_CLIENT_EVENT.TYPING_START, { conversationId });
  }

  stopTyping(conversationId: string) {
    this.socket?.emit(WS_CLIENT_EVENT.TYPING_STOP, { conversationId });
  }

  // Call signaling
  sendCallOffer(conversationId: string, sdp: unknown, video = false) {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_OFFER, { conversationId, sdp, video });
  }

  sendCallAnswer(conversationId: string, sdp: unknown) {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_ANSWER, { conversationId, sdp });
  }

  sendIceCandidate(conversationId: string, candidate: unknown) {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_ICE, { conversationId, candidate });
  }

  endCall(conversationId: string) {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_END, { conversationId });
  }
}

export const socketManager = new SocketManager();
