// src/features/supplier/services/supplierWarehouseService.ts
//
// Warehouses are supplier addresses. The supplier is resolved from the JWT
// (@GetUser('id')), so no id is sent from the client.
//
// ── Response envelopes ───────────────────────────────────────────────────────
// A global interceptor wraps every response in { success, message, data }.
// Some service methods *also* wrap their own payload, so the useful value can
// sit one or two `data` levels deep:
//
//   GET  /supplier/addresses  → { success, message, data: { data: [...] } }
//   POST /supplier/addresses  → { success, message, data: { ...warehouse } }
//
// `digArray` / `digObject` walk down through `data` keys until they find the
// right kind of value, so both depths work. Unexpected shapes throw a short,
// user-safe message; the offending payload goes to the console, never the UI.

import { serverApi } from '@/lib/api/client';
import type { Warehouse, WarehouseInput } from '../types/warehouse.types';

const MAX_DEPTH = 3;

function digArray<T>(payload: unknown): T[] | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let current: any = payload;
  for (let i = 0; i <= MAX_DEPTH; i++) {
    if (Array.isArray(current)) return current as T[];
    if (current && typeof current === 'object' && 'data' in current) {
      current = current.data;
      continue;
    }
    return null;
  }
  return null;
}

function digObject<T>(payload: unknown): T | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let current: any = payload;
  for (let i = 0; i <= MAX_DEPTH; i++) {
    if (!current || typeof current !== 'object' || Array.isArray(current)) return null;
    // A record we care about has an id; envelopes don't.
    if ('id' in current) return current as T;
    if ('data' in current) {
      current = current.data;
      continue;
    }
    return null;
  }
  return null;
}

/** Logs the real payload for debugging, throws a message safe to show a user. */
function shapeError(endpoint: string, payload: unknown): Error {
  // eslint-disable-next-line no-console
  console.error(`[warehouse] Unexpected response from ${endpoint}:`, payload);
  return new Error('The server returned an unexpected response.');
}

export const supplierWarehouseService = {
  /** GET /supplier/addresses */
  list: async (): Promise<Warehouse[]> => {
    const { data } = await serverApi.get('/supplier/addresses');
    const warehouses = digArray<Warehouse>(data);
    if (!warehouses) throw shapeError('GET /supplier/addresses', data);
    return warehouses;
  },

  /** POST /supplier/addresses */
  create: async (input: WarehouseInput): Promise<Warehouse> => {
    const { data } = await serverApi.post('/supplier/addresses', input);
    const warehouse = digObject<Warehouse>(data);
    if (!warehouse) throw shapeError('POST /supplier/addresses', data);
    return warehouse;
  },

  /** PATCH /supplier/addresses/:id */
  update: async (addressId: string, input: WarehouseInput): Promise<Warehouse> => {
    const { data } = await serverApi.patch(`/supplier/addresses/${addressId}`, input);
    const warehouse = digObject<Warehouse>(data);
    if (!warehouse) throw shapeError(`PATCH /supplier/addresses/${addressId}`, data);
    return warehouse;
  },

  /** DELETE /supplier/addresses/:id — the caller refetches, so nothing to unwrap. */
  remove: async (addressId: string): Promise<void> => {
    await serverApi.delete(`/supplier/addresses/${addressId}`);
  },

  /** PATCH /supplier/addresses/:id/primary */
  setPrimary: async (addressId: string): Promise<void> => {
    await serverApi.patch(`/supplier/addresses/${addressId}/primary`);
  },
};
