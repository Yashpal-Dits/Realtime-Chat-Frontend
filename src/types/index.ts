// ─── User Types ─────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  status: string | null;
  emailVerified: boolean;
  createdAt: string;
}

// ─── Message Types ──────────────────────────────────────────────────────────
export type MessageType = 'TEXT' | 'IMAGE' | 'VIDEO' | 'AUDIO' | 'VOICE' | 'FILE';

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read';
/** per-user read/delivered receipts (keyed by userId). */
export type MessageReceipts = Record<string, { deliveredAt?: string; readAt?: string }>;

export interface MediaAttachment {
  url: string;
  type: MessageType;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSec?: number;
  thumbnailUrl?: string;
  originalName?: string;
}

/** Record: emoji -> userIds[] */
export type MessageReactions = Record<string, string[]>;

export interface Message {
  id: string;
  conversationId: string;
  sender: User | null;
  type: MessageType;
  content: string | null;
  media: MediaAttachment | null;
  replyTo: string | null;
  replyToMessage?: Message | null;
  reactions: MessageReactions;
  editedAt: string | null;
  isDeleted: boolean;
  metadata: { aiAssisted?: boolean } | null;
  pinnedBy: string | null;
  pinnedAt: string | null;
  bookmarked: boolean;
  createdAt: string;
  /** Client-side only: optimistic id assigned before server confirms. */
  tempId?: string;
  /** Client-side only: pending flag for optimistic messages. */
  pending?: boolean;
  /** Client-side only: send/delivered/read for outgoing messages. */
  status?: MessageStatus;
  /** Client-side only: per-user receipts (for group chats). */
  receipts?: MessageReceipts;
  /** Client-side only: flag when this message failed to send. */
  failed?: boolean;
}

// ─── Conversation Types ────────────────────────────────────────────────────
export type ConversationType = 'DIRECT' | 'GROUP';

export interface LastMessagePreview {
  messageId: string;
  senderId: string;
  type: string;
  preview: string;
  createdAt: string;
}

export interface ConversationMember {
  user: User;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
  joinedAt: string;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name: string | null;
  avatarUrl: string | null;
  description: string | null;
  memberCount: number;
  members?: ConversationMember[];
  lastMessage: LastMessagePreview | null;
  unreadCount: number;
  muted: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Friends Types ─────────────────────────────────────────────────────────
export type FriendshipStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'BLOCKED';

export interface FriendRequest {
  id: string;
  /** other user (requester when viewing incoming, addressee when outgoing) */
  user: User;
  createdAt: string;
}

export interface Friendship {
  id: string;
  requester: User;
  addressee: User;
  status: FriendshipStatus;
  createdAt: string;
}

export interface Friend extends User {
  status: 'online' | 'offline';
  lastSeenAt?: string;
}

// ─── Presence / Typing ─────────────────────────────────────────────────────
export interface PresenceUpdate {
  userId: string;
  status: 'online' | 'offline';
  lastSeenAt?: string | null;
}

export interface TypingUpdate {
  conversationId: string;
  userId: string;
  isTyping: boolean;
}

// ─── API Helpers ───────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

// ─── Auth DTOs ─────────────────────────────────────────────────────────────
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  username: string;
  password: string;
}

export interface VerifyEmailDto {
  email: string;
  code: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

// ─── Upload ────────────────────────────────────────────────────────────────
export interface UploadResult {
  url: string;
  publicId: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSec?: number;
}

// ─── AI ────────────────────────────────────────────────────────────────────
export type AiTemplate = 'joke' | 'poem' | 'fact' | 'quote' | 'pickup' | 'riddle' | 'haiku' | 'story';

export interface AiGenerateResult {
  content: string;
  items?: string[];
}

// ─── Call Signaling ────────────────────────────────────────────────────────
export interface CallSignal {
  conversationId: string;
  from: string;
  sdp?: unknown;
  candidate?: unknown;
  video?: boolean;
}
