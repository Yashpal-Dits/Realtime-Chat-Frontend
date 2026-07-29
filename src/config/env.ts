/**
 * Runtime environment configuration. Values come from Vite's import.meta.env
 * (see .env.example). Defaults mirror the handoff contract.
 */
export const env = {
  /** Base URL for the REST API. Every response is wrapped in the ApiResponse envelope. */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1',
  /** socket.io endpoint. The client connects with `auth: { token: accessToken }`. */
  socketUrl: import.meta.env.VITE_SOCKET_URL ?? 'http://localhost:4000',
  isDev: import.meta.env.DEV,
} as const;
