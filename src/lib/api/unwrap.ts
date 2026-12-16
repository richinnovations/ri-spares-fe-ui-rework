// src/lib/api/unwrap.ts
//
// The backend wraps responses inconsistently, and sometimes deeply. Observed:
//
//   { success, message, data: <payload> }
//   { success, message, data: { message, data: <payload> } }
//   { success, data: { success, data: { items: [...], pagination } } }
//
// These helpers walk down through the common envelope keys until they find a
// usable value, so callers don't have to know the depth. They log the offending
// payload on failure and throw a message safe to show a user — raw JSON should
// never reach the screen.

const MAX_DEPTH = 6;

// Keys an envelope may nest the real payload under.
const WRAPPER_KEYS = ['data', 'items', 'results', 'records'] as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function nextLevel(current: any): any | undefined {
  for (const key of WRAPPER_KEYS) {
    if (current && typeof current === 'object' && key in current) {
      return current[key];
    }
  }
  return undefined;
}

/** Descend through wrapper keys until an array is found. */
export function digArray<T>(payload: unknown): T[] | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let current: any = payload;
  for (let i = 0; i <= MAX_DEPTH; i++) {
    if (Array.isArray(current)) return current as T[];
    const next = nextLevel(current);
    if (next === undefined) return null;
    current = next;
  }
  return null;
}

/**
 * Descend through wrapper keys until a record is found.
 * A record is recognised by `idKey` (default 'id'); envelopes don't have one.
 */
export function digObject<T>(payload: unknown, idKey = 'id'): T | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let current: any = payload;
  for (let i = 0; i <= MAX_DEPTH; i++) {
    if (current && typeof current === 'object' && !Array.isArray(current) && idKey in current) {
      return current as T;
    }
    const next = nextLevel(current);
    if (next === undefined) return null;
    current = next;
  }
  return null;
}

/**
 * Find a pagination total anywhere in the envelope. Handles both
 * `pagination.total` and flat `total` / `meta.total` shapes.
 */
export function digTotal(payload: unknown, fallback: number): number {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let current: any = payload;
  for (let i = 0; i <= MAX_DEPTH; i++) {
    if (current && typeof current === 'object') {
      if (typeof current.total === 'number') return current.total;
      if (current.pagination && typeof current.pagination.total === 'number') {
        return current.pagination.total;
      }
      if (current.meta && typeof current.meta.total === 'number') {
        return current.meta.total;
      }
    }
    const next = nextLevel(current);
    if (next === undefined) break;
    current = next;
  }
  return fallback;
}

/** Logs the real payload for debugging; throws a message safe to display. */
export function shapeError(scope: string, endpoint: string, payload: unknown): Error {
  // eslint-disable-next-line no-console
  console.error(`[${scope}] Unexpected response from ${endpoint}:`, payload);
  return new Error('The server returned an unexpected response.');
}