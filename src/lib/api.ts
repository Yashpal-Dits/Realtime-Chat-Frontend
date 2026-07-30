import type {
  AuthTokens,
  Conversation,
  Friend,
  FriendRequest,
  LoginDto,
  Message,
  PaginatedResponse,
  RegisterDto,
  User,
  VerifyEmailDto,
} from '../types';

// @ts-ignore - Vite env
const API_BASE = (import.meta.env?.VITE_API_URL as string) || 'http://localhost:4000';
const API_URL = `${API_BASE}/api/v1`;

class ApiClient {
  private accessToken: string | null = null;

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.accessToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.accessToken}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      const err = new Error(data.message || 'Request failed');
      (err as any).statusCode = response.status;
      throw err;
    }

    return data.data ?? data;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // AUTH
  // ═══════════════════════════════════════════════════════════════════════════

  async register(dto: RegisterDto): Promise<{ user: User }> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async verifyEmail(dto: VerifyEmailDto): Promise<{ user: User }> {
    return this.request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async resendVerification(email: string): Promise<void> {
    return this.request('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async login(dto: LoginDto): Promise<{ accessToken: string; refreshToken: string; user: User }> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(dto),
    });
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    return this.request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  async logout(refreshToken: string): Promise<void> {
    return this.request('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  async getMe(): Promise<User> {
    return this.request('/auth/me');
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ oldPassword, newPassword }),
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // USERS
  // ═══════════════════════════════════════════════════════════════════════════

  async searchUsers(query: string): Promise<User[]> {
    return this.request(`/users/search?q=${encodeURIComponent(query)}`);
  }

  async getUserById(id: string): Promise<User> {
    return this.request(`/users/${id}`);
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    return this.request('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getUserPresence(userId: string): Promise<{ userId: string; status: string; lastSeenAt: string | null }> {
    return this.request(`/users/${userId}/last-seen`);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // FRIENDS
  // ═══════════════════════════════════════════════════════════════════════════

  async getFriends(): Promise<Friend[]> {
    return this.request('/friends');
  }

  async sendFriendRequest(addresseeId: string): Promise<FriendRequest> {
    return this.request('/friends/requests', {
      method: 'POST',
      body: JSON.stringify({ addresseeId }),
    });
  }

  async getIncomingRequests(): Promise<FriendRequest[]> {
    return this.request('/friends/requests/incoming');
  }

  async getOutgoingRequests(): Promise<FriendRequest[]> {
    return this.request('/friends/requests/outgoing');
  }

  async respondToRequest(requestId: string, status: 'accepted' | 'declined'): Promise<void> {
    return this.request(`/friends/requests/${requestId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async unfriend(userId: string): Promise<void> {
    return this.request(`/friends/${userId}`, {
      method: 'DELETE',
    });
  }

  async blockUser(userId: string): Promise<void> {
    return this.request(`/friends/block/${userId}`, {
      method: 'POST',
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // CONVERSATIONS
  // ═══════════════════════════════════════════════════════════════════════════

  async getConversations(): Promise<Conversation[]> {
    return this.request('/conversations');
  }

  async getConversation(id: string): Promise<Conversation> {
    return this.request(`/conversations/${id}`);
  }

  async createDirectConversation(friendId: string): Promise<Conversation> {
    return this.request('/conversations/direct', {
      method: 'POST',
      body: JSON.stringify({ friendId }),
    });
  }

  async createGroupConversation(data: { name: string; memberIds: string[]; avatarUrl?: string }): Promise<Conversation> {
    return this.request('/conversations/group', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateConversation(id: string, data: Partial<Conversation>): Promise<Conversation> {
    return this.request(`/conversations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async addMembers(conversationId: string, memberIds: string[]): Promise<void> {
    return this.request(`/conversations/${conversationId}/members`, {
      method: 'POST',
      body: JSON.stringify({ memberIds }),
    });
  }

  async removeMember(conversationId: string, userId: string): Promise<void> {
    return this.request(`/conversations/${conversationId}/members/${userId}`, {
      method: 'DELETE',
    });
  }

  async leaveConversation(id: string): Promise<void> {
    return this.request(`/conversations/${id}/leave`, {
      method: 'POST',
    });
  }

  async markConversationRead(id: string, lastMessageId?: string): Promise<void> {
    return this.request(`/conversations/${id}/read`, {
      method: 'POST',
      body: JSON.stringify({ lastMessageId }),
    });
  }

  async toggleMute(id: string): Promise<void> {
    return this.request(`/conversations/${id}/mute`, {
      method: 'PATCH',
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // MESSAGES
  // ═══════════════════════════════════════════════════════════════════════════

  async getMessages(
    conversationId: string,
    cursor?: string,
    limit = 50
  ): Promise<PaginatedResponse<Message>> {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set('cursor', cursor);
    return this.request(`/conversations/${conversationId}/messages?${params}`);
  }

  async sendMessage(
    conversationId: string,
    data: { type?: string; content?: string; media?: unknown; replyTo?: string }
  ): Promise<Message> {
    return this.request(`/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async editMessage(messageId: string, content: string): Promise<Message> {
    return this.request(`/messages/${messageId}`, {
      method: 'PATCH',
      body: JSON.stringify({ content }),
    });
  }

  async deleteMessage(messageId: string): Promise<void> {
    return this.request(`/messages/${messageId}`, {
      method: 'DELETE',
    });
  }

  async addReaction(messageId: string, emoji: string): Promise<void> {
    return this.request(`/messages/${messageId}/reactions`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    });
  }

  async removeReaction(messageId: string, emoji: string): Promise<void> {
    return this.request(`/messages/${messageId}/reactions`, {
      method: 'DELETE',
      body: JSON.stringify({ emoji }),
    });
  }

  async searchMessages(conversationId: string, query: string): Promise<Message[]> {
    return this.request(`/search/messages?conversationId=${conversationId}&q=${encodeURIComponent(query)}`);
  }

  async getReadBy(messageId: string): Promise<User[]> {
    return this.request(`/messages/${messageId}/read-by`);
  }

  async togglePin(messageId: string): Promise<void> {
    return this.request(`/messages/${messageId}/pin`, {
      method: 'POST',
    });
  }

  async getPinnedMessages(conversationId: string): Promise<Message[]> {
    return this.request(`/conversations/${conversationId}/pinned`);
  }

  async toggleBookmark(messageId: string): Promise<void> {
    return this.request(`/messages/${messageId}/bookmark`, {
      method: 'POST',
    });
  }

  async getBookmarks(): Promise<Message[]> {
    return this.request('/bookmarks');
  }
}

export const api = new ApiClient();
