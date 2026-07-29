/**
 * In-memory store for the short-lived access token (15min TTL).
 *
 * Per the handoff: the access token lives in memory only (never localStorage,
 * to limit XSS blast radius). The refresh token is an httpOnly cookie managed
 * entirely by the browser / backend. The socket manager reads the token from
 * here to populate `auth.token` on connect.
 */
let accessToken: string | null = null;

export const getAccessToken = (): string | null => accessToken;

export const setAccessToken = (token: string | null): void => {
  accessToken = token;
};

export const clearAccessToken = (): void => {
  accessToken = null;
};
