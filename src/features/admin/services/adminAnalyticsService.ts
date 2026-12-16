// src/features/admin/services/adminAnalyticsService.ts
//
// Platform-wide analytics for the admin dashboard (AnalyticsController).
// All these routes are unguarded on the backend today — see SECURITY NOTE below.
//
// NOTE: Prisma Decimal columns serialise to strings; `month` is a Date that
// serialises to an ISO string. Typed accordingly.
//
// SECURITY NOTE (backend): the platform routes (/analytics/platform, /revenue,
// /scorecard, /inventory, etc.) have NO guard. Any logged-in user — or an
// anonymous caller — can read them. Add @UseGuards(JwtGuard, RolesGuard) +
// @Roles('ADMIN','SUPER_ADMIN') to the platform section of AnalyticsController.

import { serverApi } from '@/lib/api/client';
import { digArray, digObject, shapeError } from '@/lib/api/unwrap';

// ── Types ────────────────────────────────────────────────────────────────────

export interface PlatformKpis {
  revenue: {
    totalRevenue: number;
    totalCommission: number;
    totalOrders: number;
    aov: number;
  };
  quotes: {
    totalQuotes: number;
    activeQuotes: number;
    expiredQuotes: number;
  };
  /** keyed by OrderStatus enum value */
  ordersByStatus: Record<string, number>;
}

export interface RevenueRow {
  supplierId: string;
  businessName: string | null;
  /** ISO date string, first of month */
  month: string;
  orderCount: number;
  grossRevenue: number;
  commission: number;
  netPayout: number;
}

export interface OrderFunnelRow {
  orderStatus: string;
  paymentStatus: string;
  orders: number;
  totalValue: number;
}

export interface TopPart {
  partNumber: string;
  partName: string | null;
  unitsSold: number;
  revenue: number;
  avgUnitPrice: number;
  listPriceDelta: number;
}

export interface QuoteScenarioRow {
  scenario: string;
  count: number;
  totalValue: number;
  convertedCount: number;
  conversionPct: number;
}

export interface ScorecardRow {
  supplierId: string;
  businessName: string | null;
  status: string;
  rating: number;
  /** fraction, e.g. 0.15 */
  commissionRate: number;
  totalOrders: number;
  grossRevenue: number;
  avgOrderValue: number;
  effectiveCommissionPct: number;
}

export interface InventoryHealthRow {
  supplierId: string;
  businessName: string | null;
  catalogItems: number;
  totalStock: number;
  reserved: number;
  available: number;
  stockouts: number;
  priceOverrides: number;
  stockoutRatePct: number;
}

// ── Service ──────────────────────────────────────────────────────────────────

async function getArray<T>(endpoint: string): Promise<T[]> {
  const { data } = await serverApi.get(endpoint);
  const rows = digArray<T>(data);
  if (!rows) throw shapeError('admin-analytics', `GET ${endpoint}`, data);
  return rows;
}

export const adminAnalyticsService = {
  getPlatformKpis: async (): Promise<PlatformKpis> => {
    const endpoint = '/analytics/platform';
    const { data } = await serverApi.get(endpoint);
    // KPIs is a nested object, not array/record-with-id. Peel envelope by hand.
    const obj = digObject<PlatformKpis>(data, 'revenue');
    if (!obj) throw shapeError('admin-analytics', `GET ${endpoint}`, data);
    return obj;
  },

  getRevenue: (params?: { from?: string; to?: string }) =>
    (async () => {
      const { data } = await serverApi.get('/analytics/revenue', { params });
      const rows = digArray<RevenueRow>(data);
      if (!rows) throw shapeError('admin-analytics', 'GET /analytics/revenue', data);
      return rows;
    })(),

  getOrderFunnel: () => getArray<OrderFunnelRow>('/analytics/orders/funnel'),
  getTopParts: (limit = 10) =>
    (async () => {
      const { data } = await serverApi.get('/analytics/parts/top', { params: { limit } });
      const rows = digArray<TopPart>(data);
      if (!rows) throw shapeError('admin-analytics', 'GET /analytics/parts/top', data);
      return rows;
    })(),
  getQuoteScenarios: () => getArray<QuoteScenarioRow>('/analytics/quotes/scenarios'),
  getScorecard: () => getArray<ScorecardRow>('/analytics/scorecard'),
  getInventoryHealth: () => getArray<InventoryHealthRow>('/analytics/inventory'),
};