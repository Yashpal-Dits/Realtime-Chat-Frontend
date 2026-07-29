import type { User } from './user';

export type MessageType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'FILE' | 'SYSTEM';

export interface Reaction {
  emoji: string;
  userIds: string[];
  count: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender?: User | null;
  type: MessageType;
  content?: string | null;
  mediaUrl?: string | null;
  replyTo?: Message | string | null;
  reactions?: Reaction[];
  readBy?: string[];
  pinned?: boolean;
  bookmarked?: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface SendMessagePayload {
  conversationId: string;
  type?: MessageType;
  content?: string;
  media?: unknown;
  replyTo?: string;
}

export interface EditMessagePayload {
  messageId: string;
  content: string;
}

export interface ReactionPayload {
  messageId: string;
  emoji: string;
}
