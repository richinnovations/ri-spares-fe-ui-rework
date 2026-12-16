// src/lib/api/errors.ts
//
// One normalized error type for the whole app. Every rejection that leaves the axios
// client is converted to an `ApiError` (see client.ts), so hooks/services never have to
// re-derive a message from an unknown `catch` value — they read `err.message`/`err.status`.

import axios from 'axios';

export class ApiError extends Error {
  /** HTTP status, or undefined for network/timeout errors. */
  readonly status?: number;
  /** Machine-readable code when the backend provides one. */
  readonly code?: string;
  /** Raw response body (for callers that need more than the message). */
  readonly data?: unknown;

  constructor(message: string, opts: { status?: number; code?: string; data?: unknown } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = opts.status;
    this.code = opts.code;
    this.data = opts.data;
  }
}

interface BackendErrorBody {
  message?: string | string[];
  error?: string;
  code?: string;
}

/** Pull the most useful human message out of a backend error body. */
function messageFromBody(body: unknown): string | undefined {
  if (!body || typeof body !== 'object') return undefined;
  const b = body as BackendErrorBody;
  if (Array.isArray(b.message)) return b.message.join(', ');
  if (typeof b.message === 'string') return b.message;
  if (typeof b.error === 'string') return b.error;
  return undefined;
}

/**
 * Convert any thrown value into an `ApiError`. Handles axios errors (server body,
 * network, timeout, cancellation), plain `Error`s, and everything else.
 */
export function toApiError(err: unknown, fallback = 'Something went wrong'): ApiError {
  if (err instanceof ApiError) return err;

  if (axios.isAxiosError(err)) {
    if (axios.isCancel(err)) return new ApiError('Request cancelled', { code: 'CANCELLED' });
    const status = err.response?.status;
    const body = err.response?.data;
    const code = (body as BackendErrorBody | undefined)?.code;
    const message =
      messageFromBody(body) ??
      (err.code === 'ECONNABORTED' ? 'Request timed out' : undefined) ??
      (status ? `Request failed (${status})` : err.message || 'Network error');
    return new ApiError(message, { status, code, data: body });
  }

  if (err instanceof Error) return new ApiError(err.message || fallback);
  return new ApiError(fallback);
}

/** Convenience: get just the human-readable message from any thrown value. */
export function extractErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  return toApiError(err, fallback).message;
}
