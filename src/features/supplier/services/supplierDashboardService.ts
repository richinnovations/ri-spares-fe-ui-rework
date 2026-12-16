// src/features/supplier/services/supplierDashboardService.ts
//
// GET /supplier/dashboard/* — all routes are guarded by JwtGuard + RolesGuard
// and resolve the supplier from the JWT (@GetUser('id')), so no id is sent
// from the client.

import { serverApi } from '@/lib/api/client';
import type {
  DashboardStatsResponse,
  RecentOrder,
  LowStockItem,
} from '../types/dashboard.types';

// ── Envelope handling ────────────────────────────────────────────────────────
//
// Some backends wrap responses in `{ statusCode, message, data }` via a global
// interceptor; others return the payload directly. These helpers accept either.
//
// On an unexpected shape they throw with the shape included, so the failure is
// legible in the console instead of surfacing as `x.map is not a function`
// deep inside a component.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function unwrap(payload: any): any {
  if (payload && typeof payload === 'object' && !Array.isArray(payload) && 'data' in payload) {
    return payload.data;
  }
  return payload;
}

function expectArray<T>(payload: unknown, endpoint: string): T[] {
  const value = unwrap(payload);
  if (!Array.isArray(value)) {
    throw new Error(
      `${endpoint} expected an array but received ${typeof value}: ${JSON.stringify(value)?.slice(0, 200)}`,
    );
  }
  return value as T[];
}

function expectObject<T>(payload: unknown, endpoint: string): T {
  const value = unwrap(payload);
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(
      `${endpoint} expected an object but received ${typeof value}: ${JSON.stringify(value)?.slice(0, 200)}`,
    );
  }
  return value as T;
}

// ── Calls ────────────────────────────────────────────────────────────────────

export const supplierDashboardService = {
  /** GET /supplier/dashboard/stats */
  getStats: async (): Promise<DashboardStatsResponse> => {
    const { data } = await serverApi.get('/supplier/dashboard/stats');
    return expectObject<DashboardStatsResponse>(data, 'GET /supplier/dashboard/stats');
  },

  /** GET /supplier/dashboard/recent-orders — newest 10. */
  getRecentOrders: async (): Promise<RecentOrder[]> => {
    const { data } = await serverApi.get('/supplier/dashboard/recent-orders');
    return expectArray<RecentOrder>(data, 'GET /supplier/dashboard/recent-orders');
  },

  /** GET /supplier/dashboard/low-stock — defaults to a threshold of 5 server-side. */
  getLowStock: async (threshold?: number): Promise<LowStockItem[]> => {
    const { data } = await serverApi.get('/supplier/dashboard/low-stock', {
      params: threshold !== undefined ? { threshold } : undefined,
    });
    return expectArray<LowStockItem>(data, 'GET /supplier/dashboard/low-stock');
  },
};