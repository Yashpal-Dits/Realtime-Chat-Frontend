import type {
  AuthResponse,
  AuthTokens,
  Conversation,
  FriendRequest,
  LoginDto,
  Message,
  PaginatedResponse,
  RegisterDto,
  UploadResult,
  User,
  AiGenerateResult,
  AiTemplate,
} from '../types';

// @ts-ignore - Vite env
// In dev (npm run dev) we proxy /api through Vite to avoid CORS, so we can use
// a relative URL. In production (or if explicitly set) use VITE_API_URL.
const API_BASE = (import.meta.env?.VITE_API_URL as string) || '';
const API_URL = `${API_BASE}/api/v1`;

export class ApiError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

type RefreshSubscriber = (token: string | null) => void;

class ApiClient {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private isRefreshing = false;
  private refreshSubscribers: RefreshSubscriber[] = [];
  private onRefreshFailed?: () => void;

  setTokens(access: string | null, refresh: string | null) {
    this.accessToken = access;
    this.refreshToken = refresh;
  }

  setAccessToken(token: string | null) {
    this.accessToken = token;
  }

  onRefreshFailure(cb: () => void) {
    this.onRefreshFailed = cb;
  }

  private subscribeTokenRefresh(cb: RefreshSubscriber) {
    this.refreshSubscribers.push(cb);
  }

  private onTokenRefreshed(token: string | null) {
    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];
  }

  private async refreshAccessToken(): Promise<string | null> {
    if (!this.refreshToken) return null;
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });
      if (!res.ok) throw new Error('refresh failed');
      const data = await res.json();
      const tokens: AuthTokens = data.data ?? data;
      this.accessToken = tokens.accessToken;
      this.refreshToken = tokens.refreshToken;
      return tokens.accessToken;
    } catch {
      return null;
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    _retry = 0,
  ): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.accessToken) {
      headers['Authorization'] = `Bearer ${this.accessToken}`;
    }

    let response: Response;
    try {
      response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
      });
    } catch (err) {
      // Network error (server down, CORS blocked, offline)
      const msg =
        err instanceof TypeError && /fetch/i.test(err.message)
          ? `Cannot reach server at ${API_BASE}. Is the backend running?`
          : (err as Error).message || 'Network error';
      throw new ApiError(msg, 0);
    }

    // 401 → try refresh once
    if (response.status === 401 && _retry === 0 && this.refreshToken) {
      if (!this.isRefreshing) {
        this.isRefreshing = true;
        const newToken = await this.refreshAccessToken();
        this.isRefreshing = false;
        this.onTokenRefreshed(newToken);
        if (!newToken) {
          this.onRefreshFailed?.();
          throw new ApiError('Session expired', 401);
        }
      }
      // wait for refresh
      return new Promise<T>((resolve, reject) => {
        this.subscribeTokenRefresh((token) => {
          if (!token) return reject(new ApiError('Session expired', 401));
          this.request<T>(endpoint, options, _retry + 1).then(resolve, reject);
        });
      });
    }

    let data: any = null;
    const text = await response.text();
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { message: text };
    }

    if (!response.ok) {
      const msg = data?.message || 'Request failed';
      throw new ApiError(typeof msg === 'string' ? msg : JSON.stringify(msg), response.status);
    }

    return (data?.data ?? data) as T;
  }

  private async uploadFileRequest<T>(
    endpoint: string,
    file: File,
  ): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);

    const headers: Record<string, string> = {};
    if (this.accessToken) headers['Authorization'] = `Bearer ${this.accessToken}`;

    let res: Response;
    try {
      res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: formData,
      });
    } catch (err) {
      throw new ApiError(
        `Cannot reach server at ${API_BASE}. Is the backend running?`,
        0,
      );
    }
    const data = await res.json();
    if (!res.ok) throw new ApiError(data?.message || 'Upload failed', res.status);
    return (data?.data ?? data) as T;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // AUTH
  // ═══════════════════════════════════════════════════════════════════════════

  async register(dto: RegisterDto): Promise<{ user: User }> {
    return this.request('/auth/register', { method: 'POST', body: JSON.stringify(dto) });
  }

  async verifyEmail(email: string, code: string): Promise<{ user: User }> {
    return this.request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
  }

  async resendVerification(email: string): Promise<void> {
    return this.request('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async forgotPassword(email: string): Promise<void> {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(email: string, code: string, newPassword: string): Promise<void> {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    });
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify(dto) });
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    return this.request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  async logout(refreshToken: string): Promise<void> {
    try {
      await this.request('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      /* swallow */
    }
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
  // MEDIA
  // ═══════════════════════════════════════════════════════════════════════════

  async uploadFile(file: File): Promise<UploadResult> {
    return this.uploadFileRequest('/media/upload', file);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // FRIENDS
  // ═══════════════════════════════════════════════════════════════════════════

  async getFriends(): Promise<User[]> {
    return this.request('/friends');
  }

  async sendFriendRequest(addresseeId: string): Promise<any> {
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

  async respondToRequest(requestId: string, status: 'ACCEPTED' | 'DECLINED'): Promise<void> {
    return this.request(`/friends/requests/${requestId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async unfriend(userId: string): Promise<void> {
    return this.request(`/friends/${userId}`, { method: 'DELETE' });
  }

  async blockUser(userId: string): Promise<void> {
    return this.request(`/friends/block/${userId}`, { method: 'POST' });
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

  async createGroupConversation(data: {
    name: string;
    memberIds: string[];
    description?: string;
  }): Promise<Conversation> {
    return this.request('/conversations/group', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateConversation(id: string, data: { name?: string; avatarUrl?: string; description?: string }): Promise<Conversation> {
    return this.request(`/conversations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async addMembers(conversationId: string, memberIds: string[]): Promise<Conversation> {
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
    return this.request(`/conversations/${id}/leave`, { method: 'POST' });
  }

  async markConversationRead(id: string, lastMessageId?: string | null): Promise<void> {
    return this.request(`/conversations/${id}/read`, {
      method: 'POST',
      body: JSON.stringify({ lastMessageId: lastMessageId ?? null }),
    });
  }

  async toggleMute(id: string): Promise<{ muted: boolean }> {
    return this.request(`/conversations/${id}/mute`, { method: 'PATCH' });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // MESSAGES
  // ═══════════════════════════════════════════════════════════════════════════

  async getMessages(
    conversationId: string,
    cursor?: string | null,
    limit = 50,
  ): Promise<PaginatedResponse<Message>> {
    const params = new URLSearchParams({ limit: String(limit) });
    if (cursor) params.set('cursor', cursor);
    return this.request(`/conversations/${conversationId}/messages?${params}`);
  }

  async sendMessage(
    conversationId: string,
    data: { type?: string; content?: string; media?: any; replyTo?: string },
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
    return this.request(`/messages/${messageId}`, { method: 'DELETE' });
  }

  async addReaction(messageId: string, emoji: string): Promise<Message> {
    return this.request(`/messages/${messageId}/reactions`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    });
  }

  async removeReaction(messageId: string, emoji: string): Promise<Message> {
    return this.request(`/messages/${messageId}/reactions`, {
      method: 'DELETE',
      body: JSON.stringify({ emoji }),
    });
  }

  async searchMessages(conversationId: string, query: string): Promise<Message[]> {
    return this.request(
      `/search/messages?conversationId=${conversationId}&q=${encodeURIComponent(query)}`,
    );
  }

  async getReadBy(messageId: string): Promise<User[]> {
    return this.request(`/messages/${messageId}/read-by`);
  }

  async togglePin(messageId: string): Promise<Message> {
    return this.request(`/messages/${messageId}/pin`, { method: 'POST' });
  }

  async getPinnedMessages(conversationId: string): Promise<Message[]> {
    return this.request(`/conversations/${conversationId}/pinned`);
  }

  async toggleBookmark(messageId: string): Promise<Message> {
    return this.request(`/messages/${messageId}/bookmark`, { method: 'POST' });
  }

  async getBookmarks(): Promise<Message[]> {
    return this.request('/bookmarks');
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // AI
  // ═══════════════════════════════════════════════════════════════════════════

  async aiGenerate(prompt: string, template?: AiTemplate, count?: number): Promise<AiGenerateResult> {
    return this.request('/ai/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt, template, count }),
    });
  }

  async aiQuota(): Promise<{ remaining: number }> {
    return this.request('/ai/quota');
  }
}

export const api = new ApiClient();
