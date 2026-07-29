/**
 * Envelope wrapping every REST response from the backend.
 * e.g. { statusCode: 200, success: true, message: "OK", data: {...} }
 */
export interface ApiResponse<T = unknown> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

/**
 * Cursor-paginated payload. The contract uses `?cursor=&limit=` on the
 * messages endpoint; shape below is the assumed backend response (adjust if
 * the backend differs).
 */
export interface Paginated<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
  total?: number;
}

export class ApiError extends Error {
  statusCode: number;
  success: boolean;
  constructor(message: string, statusCode: number, success: boolean) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.success = success;
  }
}
