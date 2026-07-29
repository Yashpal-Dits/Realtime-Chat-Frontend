import type { User } from './user';
import type { Message } from './message';

export type ConversationType = 'DIRECT' | 'GROUP';

export interface ConversationParticipant {
  userId: string;
  role?: 'OWNER' | 'ADMIN' | 'MEMBER';
  joinedAt?: string;
  user?: User;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name?: string | null;
  avatarUrl?: string | null;
  createdBy?: string;
  participants: ConversationParticipant[];
  lastMessage?: Message | null;
  unreadCount?: number;
  isMuted?: boolean;
  pinnedCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDirectConversationPayload {
  friendId: string;
}

export interface CreateGroupConversationPayload {
  name: string;
  memberIds: string[];
}

export interface UpdateConversationPayload {
  name?: string;
  avatarUrl?: string;
}
