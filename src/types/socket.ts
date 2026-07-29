import type { Message } from './message';
import type { PresenceStatus } from './user';

/** Map of server-emitted events and their payloads. */
export interface ServerToClientEvents {
  'message:new': (payload: Message) => void;
  'message:updated': (payload: { id: string; [key: string]: unknown }) => void;
  'message:deleted': (payload: { messageId: string; conversationId: string }) => void;
  'reaction:updated': (payload: {
    messageId: string;
    conversationId: string;
    reactions: unknown[];
  }) => void;
  'unread:update': (payload: { conversationId: string; unreadCount: number }) => void;
  'presence:update': (payload: {
    userId: string;
    status: PresenceStatus;
    lastSeenAt: string;
  }) => void;
  'typing:update': (payload: {
    conversationId: string;
    userId: string;
    isTyping: boolean;
  }) => void;
  'call:incoming': (payload: {
    conversationId: string;
    from: string;
    sdp: unknown;
    video: boolean;
  }) => void;
  'call:answer': (payload: { conversationId: string; from: string; sdp: unknown }) => void;
  'call:ice': (payload: { conversationId: string; from: string; candidate: unknown }) => void;
  'call:ended': (payload: { conversationId: string; from: string }) => void;
  error: (payload: { message: string }) => void;
}

/** Map of client-emitted events and their payloads. */
export interface ClientToServerEvents {
  'message:send': (payload: {
    conversationId: string;
    type?: string;
    content?: string;
    media?: unknown;
    replyTo?: string;
  }) => void;
  'message:edit': (payload: { messageId: string; content: string }) => void;
  'message:delete': (payload: { messageId: string }) => void;
  'reaction:add': (payload: { messageId: string; emoji: string }) => void;
  'reaction:remove': (payload: { messageId: string; emoji: string }) => void;
  'conversation:read': (payload: { conversationId: string; lastMessageId?: string }) => void;
  'typing:start': (payload: { conversationId: string }) => void;
  'typing:stop': (payload: { conversationId: string }) => void;
  'call:offer': (payload: { conversationId: string; sdp: unknown; video?: boolean }) => void;
  'call:answer': (payload: { conversationId: string; sdp: unknown }) => void;
  'call:ice': (payload: { conversationId: string; candidate: unknown }) => void;
  'call:end': (payload: { conversationId: string }) => void;
}
