// User Types
export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthenticatedUser extends User {
  accessToken: string;
  refreshToken: string;
}

// Message Types
export type MessageType = 'text' | 'image' | 'video' | 'audio' | 'file';

export interface MessageMedia {
  url: string;
  type: MessageType;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  thumbnailUrl?: string;
}

export interface MessageReaction {
  emoji: string;
  userId: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender?: User;
  type: MessageType;
  content?: string;
  media?: MessageMedia;
  replyTo?: string;
  replyToMessage?: Message;
  reactions: MessageReaction[];
  isPinned: boolean;
  isEdited: boolean;
  isDeleted: boolean;
  readBy: string[];
  createdAt: string;
  updatedAt: string;
}

// Conversation Types
export type ConversationType = 'direct' | 'group';

export interface ConversationMember {
  userId: string;
  user?: User;
  role: 'owner' | 'admin' | 'member';
  joinedAt: string;
  isMuted: boolean;
  lastReadMessageId?: string;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name?: string;
  avatarUrl?: string;
  description?: string;
  members: ConversationMember[];
  lastMessage?: Message;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

// Friend Types
export type FriendshipStatus = 'pending' | 'accepted' | 'declined' | 'blocked';

export interface FriendRequest {
  id: string;
  requesterId: string;
  requester?: User;
  addresseeId: string;
  addressee?: User;
  status: FriendshipStatus;
  createdAt: string;
}

export interface Friend extends User {
  friendshipId: string;
  status: 'online' | 'offline';
  lastSeenAt?: string;
}

// Presence Types
export interface PresenceUpdate {
  userId: string;
  status: 'online' | 'offline';
  lastSeenAt?: string;
}

export interface TypingUpdate {
  conversationId: string;
  userId: string;
  isTyping: boolean;
}

// API Response Types
export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  items: T[];
  cursor?: string;
  hasMore: boolean;
}

// Auth DTOs
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  username: string;
  displayName: string;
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

// Socket Event Types
export interface CallSignal {
  conversationId: string;
  from: string;
  sdp?: unknown;
  candidate?: unknown;
  video?: boolean;
}
