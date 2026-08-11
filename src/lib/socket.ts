import { io, Socket } from 'socket.io-client';
import type {
  Message,
  PresenceUpdate,
  TypingUpdate,
  Conversation,
} from '../types';

// @ts-ignore - Vite env
// In dev connect to same origin (Vite proxies /socket.io to backend).
// In production set VITE_SOCKET_URL to your backend.
const SOCKET_URL = (import.meta.env?.VITE_SOCKET_URL as string) || window.location.origin;

// ────────────────────────────────────────────────────────────────────────────
// WebSocket Event Names (must match backend constants 1:1)
// ────────────────────────────────────────────────────────────────────────────
export const WS_CLIENT_EVENT = {
  MESSAGE_SEND: 'message:send',
  MESSAGE_EDIT: 'message:edit',
  MESSAGE_DELETE: 'message:delete',
  REACTION_ADD: 'reaction:add',
  REACTION_REMOVE: 'reaction:remove',
  CONVERSATION_READ: 'conversation:read',
  CONVERSATION_JOIN: 'conversation:join',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',
  PRESENCE_PING: 'presence:ping',
  MESSAGE_DELIVERED: 'message:delivered',

  // ── WebRTC call signaling (client → server) ────────────────────────
  CALL_INVITE: 'call:invite',   // caller  → callee (start ringing)
  CALL_ACCEPT: 'call:accept',   // callee  → caller (picked up)
  CALL_REJECT: 'call:reject',   // callee  → caller (declined/busy)
  CALL_OFFER:  'call:offer',    // caller  → callee (SDP offer)
  CALL_ANSWER: 'call:answer',   // callee  → caller (SDP answer)
  CALL_ICE:    'call:ice',      // peer    → peer   (ICE candidate)
  CALL_HANGUP: 'call:hangup',   // either  → other  (end call)
} as const;

export const WS_SERVER_EVENT = {
  MESSAGE_NEW: 'message:new',
  MESSAGE_UPDATED: 'message:updated',
  MESSAGE_DELETED: 'message:deleted',
  REACTION_UPDATED: 'reaction:updated',
  CONVERSATION_CREATED: 'conversation:created',
  CONVERSATION_UPDATED: 'conversation:updated',
  UNREAD_UPDATE: 'unread:update',
  PRESENCE_UPDATE: 'presence:update',
  TYPING_UPDATE: 'typing:update',
  MESSAGES_DELIVERED: 'messages:delivered',
  MESSAGES_READ: 'messages:read',

  // ── WebRTC call signaling (server → client) ────────────────────────
  CALL_INCOMING: 'call:incoming',       // → callee: ring!
  CALL_ACCEPTED: 'call:accepted',       // → caller: they picked up
  CALL_REJECTED: 'call:rejected',       // → caller: they declined/timed out
  CALL_OFFER:    'call:offer',          // → peer: SDP offer relayed
  CALL_ANSWER:   'call:answer',         // → peer: SDP answer relayed
  CALL_ICE:      'call:ice-candidate',  // → peer: ICE candidate relayed (note the rename)
  CALL_ENDED:    'call:ended',          // → peer: call hung up / peer disconnected / timeout

  ERROR: 'error',
} as const;

// ────────────────────────────────────────────────────────────────────────────
// Call payload types
// ────────────────────────────────────────────────────────────────────────────
export type CallType = 'voice' | 'video';

export interface CallIncomingPayload {
  callId: string;
  callerId: string;
  conversationId: string;
  type: CallType;
}

export interface CallAcceptedPayload {
  callId: string;
  calleeId: string;
}

export interface CallRejectedPayload {
  callId: string;
  reason?: 'declined' | 'busy' | 'timeout' | string;
}

export interface CallSdpPayload {
  callId: string;
  from: string;
  sdp: RTCSessionDescriptionInit;
}

export interface CallIcePayload {
  callId: string;
  from: string;
  candidate: RTCIceCandidateInit | null;
}

export interface CallEndedPayload {
  callId: string;
  reason?: 'hangup' | 'peer-disconnected' | 'timeout' | 'busy' | string;
}

export interface MessagesDeliveredPayload {
  conversationId: string;
  userId: string;
  messageIds: string[];
}

export interface MessagesReadPayload {
  conversationId: string;
  userId: string;
  lastReadMessageId: string | null;
}

// ────────────────────────────────────────────────────────────────────────────
// Handler interface
// ────────────────────────────────────────────────────────────────────────────
export interface SocketEventHandlers {
  // Messages
  onNewMessage?: (message: Message) => void;
  onMessageUpdated?: (message: Message) => void;
  onMessageDeleted?: (data: { messageId: string; conversationId: string }) => void;
  onReactionUpdated?: (data: { messageId: string; conversationId: string; reactions: Message['reactions'] }) => void;

  // Typing / presence / unread
  onTypingUpdate?: (data: TypingUpdate) => void;
  onPresenceUpdate?: (data: PresenceUpdate) => void;
  onUnreadUpdate?: (data: { conversationId: string; unreadCount: number }) => void;

  // Conversations
  onConversationCreated?: (conversation: Conversation) => void;
  onConversationUpdated?: (conversation: Conversation) => void;

  // Receipts
  onMessagesDelivered?: (data: MessagesDeliveredPayload) => void;
  onMessagesRead?: (data: MessagesReadPayload) => void;

  // Calls
  onCallIncoming?: (data: CallIncomingPayload) => void;
  onCallAccepted?: (data: CallAcceptedPayload) => void;
  onCallRejected?: (data: CallRejectedPayload) => void;
  onCallOffer?: (data: CallSdpPayload) => void;
  onCallAnswer?: (data: CallSdpPayload) => void;
  onCallIce?: (data: CallIcePayload) => void;
  onCallEnded?: (data: CallEndedPayload) => void;

  // Lifecycle
  onError?: (error: { message: string }) => void;
  onConnect?: () => void;
  onDisconnect?: (reason: string) => void;
}

type AckCallback<T = unknown> = (response: T | null, err?: { message: string }) => void;
type CallAck = { ok: boolean; callId?: string; error?: string };

// ────────────────────────────────────────────────────────────────────────────
// Socket manager (singleton)
// ────────────────────────────────────────────────────────────────────────────
class SocketManager {
  private socket: Socket | null = null;
  private handlers: SocketEventHandlers = {};
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;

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
      reconnectionDelayMax: 5000,
    });

    this.setupEventListeners();
  }

  /** Expose the raw socket so call store / overlay can add direct listeners. */
  getSocket(): Socket | null {
    return this.socket;
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  // ── listeners ────────────────────────────────────────────────────────
  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      this.reconnectAttempts = 0;
      this.handlers.onConnect?.();
    });

    this.socket.on('disconnect', (reason: string) => {
      this.handlers.onDisconnect?.(reason);
    });

    this.socket.on('connect_error', () => {
      this.reconnectAttempts++;
    });

    // Messages
    this.socket.on(WS_SERVER_EVENT.MESSAGE_NEW, (message: Message) => {
      this.handlers.onNewMessage?.(message);
    });
    this.socket.on(WS_SERVER_EVENT.MESSAGE_UPDATED, (message: Message) => {
      this.handlers.onMessageUpdated?.(message);
    });
    this.socket.on(WS_SERVER_EVENT.MESSAGE_DELETED, (data: { messageId: string; conversationId: string }) => {
      this.handlers.onMessageDeleted?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.REACTION_UPDATED, (data: { messageId: string; conversationId: string; reactions: Message['reactions'] }) => {
      this.handlers.onReactionUpdated?.(data);
    });

    // Typing / presence / unread
    this.socket.on(WS_SERVER_EVENT.TYPING_UPDATE, (data: TypingUpdate) => {
      this.handlers.onTypingUpdate?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.PRESENCE_UPDATE, (data: PresenceUpdate) => {
      this.handlers.onPresenceUpdate?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.UNREAD_UPDATE, (data: { conversationId: string; unreadCount: number }) => {
      this.handlers.onUnreadUpdate?.(data);
    });

    // Conversations
    this.socket.on(WS_SERVER_EVENT.CONVERSATION_CREATED, (conversation: Conversation) => {
      this.handlers.onConversationCreated?.(conversation);
    });
    this.socket.on(WS_SERVER_EVENT.CONVERSATION_UPDATED, (conversation: Conversation) => {
      this.handlers.onConversationUpdated?.(conversation);
    });

    // Receipts
    this.socket.on(WS_SERVER_EVENT.MESSAGES_DELIVERED, (data: MessagesDeliveredPayload) => {
      this.handlers.onMessagesDelivered?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.MESSAGES_READ, (data: MessagesReadPayload) => {
      this.handlers.onMessagesRead?.(data);
    });

    // ── Calls ──────────────────────────────────────────────────────────
    this.socket.on(WS_SERVER_EVENT.CALL_INCOMING, (data: CallIncomingPayload) => {
      this.handlers.onCallIncoming?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.CALL_ACCEPTED, (data: CallAcceptedPayload) => {
      this.handlers.onCallAccepted?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.CALL_REJECTED, (data: CallRejectedPayload) => {
      this.handlers.onCallRejected?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.CALL_OFFER, (data: CallSdpPayload) => {
      this.handlers.onCallOffer?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.CALL_ANSWER, (data: CallSdpPayload) => {
      this.handlers.onCallAnswer?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.CALL_ICE, (data: CallIcePayload) => {
      this.handlers.onCallIce?.(data);
    });
    this.socket.on(WS_SERVER_EVENT.CALL_ENDED, (data: CallEndedPayload) => {
      this.handlers.onCallEnded?.(data);
    });

    // Errors
    this.socket.on(WS_SERVER_EVENT.ERROR, (error: { message: string }) => {
      this.handlers.onError?.(error);
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // ─── MESSAGE EMIT METHODS ────────────────────────────────────────────

  sendMessage(
    conversationId: string,
    content: string,
    type = 'TEXT',
    replyTo?: string,
    media?: any,
    ack?: AckCallback<Message & { tempId?: string }>,
    tempId?: string,
  ) {
    this.socket?.emit(
      WS_CLIENT_EVENT.MESSAGE_SEND,
      { conversationId, type, content, replyTo, media, tempId },
      (response: (Message & { tempId?: string }) | null) => {
        if (response) {
          // NOTE: we do NOT call onNewMessage here because the server also
          // broadcasts the new message to the conv room (including the
          // sender's other tabs). Calling onNewMessage here would create a
          // duplicate bubble. The caller is responsible for resolving the
          // optimistic message via replaceOptimistic in the ack callback.
          ack?.(response);
        } else {
          ack?.(null, { message: 'Failed to send' });
        }
      },
    );
  }

  sendMediaMessage(
    conversationId: string,
    media: any,
    content?: string,
    ack?: AckCallback<Message & { tempId?: string }>,
    tempId?: string,
  ) {
    this.socket?.emit(
      WS_CLIENT_EVENT.MESSAGE_SEND,
      {
        conversationId,
        type: media.type,
        content,
        tempId,
        media: {
          url: media.url,
          type: media.type,
          mimeType: media.mimeType,
          sizeBytes: media.sizeBytes,
          width: media.width,
          height: media.height,
          durationSec: media.durationSec,
          thumbnailUrl: media.thumbnailUrl,
          originalName: media.originalName,
        },
      },
      (response: (Message & { tempId?: string }) | null) => {
        if (response) {
          // Don't call onNewMessage here (see note in sendMessage).
          ack?.(response);
        } else {
          ack?.(null, { message: 'Failed to send media' });
        }
      },
    );
  }

  /** Tell the server which messages were delivered to us (so senders get double grey ticks). */
  sendDeliveredReceipts(conversationId: string, messageIds: string[]) {
    if (!messageIds?.length) return;
    this.socket?.emit(WS_CLIENT_EVENT.MESSAGE_DELIVERED, { conversationId, messageIds });
  }

  editMessage(messageId: string, content: string, ack?: AckCallback<Message>) {
    this.socket?.emit(
      WS_CLIENT_EVENT.MESSAGE_EDIT,
      { messageId, content },
      (response: Message | null) => {
        if (response) {
          ack?.(response);
          this.handlers.onMessageUpdated?.(response);
        } else {
          ack?.(null, { message: 'Edit failed' });
        }
      },
    );
  }

  deleteMessage(messageId: string, ack?: AckCallback<{ ok: boolean }>) {
    this.socket?.emit(WS_CLIENT_EVENT.MESSAGE_DELETE, { messageId }, (response: any) => {
      ack?.(response);
    });
  }

  addReaction(messageId: string, emoji: string) {
    this.socket?.emit(WS_CLIENT_EVENT.REACTION_ADD, { messageId, emoji });
  }

  removeReaction(messageId: string, emoji: string) {
    this.socket?.emit(WS_CLIENT_EVENT.REACTION_REMOVE, { messageId, emoji });
  }

  markConversationRead(conversationId: string, lastMessageId?: string | null) {
    this.socket?.emit(WS_CLIENT_EVENT.CONVERSATION_READ, { conversationId, lastMessageId: lastMessageId ?? null });
  }

  joinConversation(conversationId: string, ack?: AckCallback<{ ok: boolean }>) {
    this.socket?.emit(WS_CLIENT_EVENT.CONVERSATION_JOIN, { conversationId }, (response: { ok: boolean }) => {
      ack?.(response);
    });
  }

  startTyping(conversationId: string) {
    this.socket?.emit(WS_CLIENT_EVENT.TYPING_START, { conversationId });
  }

  stopTyping(conversationId: string) {
    this.socket?.emit(WS_CLIENT_EVENT.TYPING_STOP, { conversationId });
  }

  pingPresence() {
    this.socket?.emit(WS_CLIENT_EVENT.PRESENCE_PING);
  }

  // ─── CALL SIGNALING METHODS ─────────────────────────────────────────

  /**
   * Initiate a call. Server verifies membership/busy state and rings the callee.
   * Returns { ok, callId } via ack so the caller knows the callId immediately.
   */
  callInvite(
    calleeId: string,
    conversationId: string,
    type: CallType,
    ack?: AckCallback<CallAck>,
  ) {
    this.socket?.emit(
      WS_CLIENT_EVENT.CALL_INVITE,
      { calleeId, conversationId, type },
      (response: CallAck) => {
        if (response?.ok) ack?.(response);
        else ack?.(null, { message: response?.error || 'Call failed' });
      },
    );
  }

  /** Accept an incoming call. */
  callAccept(callId: string) {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_ACCEPT, { callId });
  }

  /** Decline an incoming call / send busy signal. */
  callReject(callId: string, reason: string = 'declined') {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_REJECT, { callId, reason });
  }

  /** Send SDP offer (caller → callee) after they accept. */
  callSendOffer(callId: string, sdp: RTCSessionDescriptionInit) {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_OFFER, { callId, sdp });
  }

  /** Send SDP answer (callee → caller) after receiving offer. */
  callSendAnswer(callId: string, sdp: RTCSessionDescriptionInit) {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_ANSWER, { callId, sdp });
  }

  /** Send an ICE candidate (trickle ICE). */
  callSendIceCandidate(callId: string, candidate: RTCIceCandidateInit | null) {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_ICE, { callId, candidate });
  }

  /** Hang up an in-progress or ringing call. */
  callHangup(callId: string) {
    this.socket?.emit(WS_CLIENT_EVENT.CALL_HANGUP, { callId });
  }

  /**
   * @deprecated Use callInvite/callAccept/etc. Kept temporarily to avoid
   * breaking any existing imports; will be removed in cleanup pass.
   */
  sendCallOffer = () => { throw new Error('sendCallOffer is deprecated, use callInvite + callSendOffer'); };
  sendCallAnswer = () => { throw new Error('sendCallAnswer is deprecated, use callAccept + callSendAnswer'); };
  sendIceCandidate = () => { throw new Error('sendIceCandidate is deprecated, use callSendIceCandidate'); };
  endCall = () => { throw new Error('endCall is deprecated, use callHangup'); };
}

export const socketManager = new SocketManager();
