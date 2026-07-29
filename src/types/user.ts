export type PresenceStatus = 'ONLINE' | 'OFFLINE' | 'AWAY' | 'BUSY';

export interface User {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  bio?: string | null;
  emailVerified: boolean;
  presence?: PresenceStatus;
  lastSeenAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

/** Shape returned by POST /auth/register. */
export interface RegisterResult {
  id: string;
  email: string;
  username: string;
  emailVerified: boolean;
}
