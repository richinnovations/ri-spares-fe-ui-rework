export interface MissedSalesKpis {
  lostOrders: number;
  lostRevenue: number;
  avgPriceGap: number;
  exposureCount: number;
  currency: string;
}

export interface TimeSeriesPoint {
  date: string;
  lostOrders: number;
  lostRevenue: number;
  exposures: number;
}

export interface ProductBreakdownRow {
  partNumber: string;
  exposures: number;
  lostOrders: number;
  avgPriceGap: number;
  lostRevenue: number;
}

export interface DetailRow {
  exposureId: string;
  exposedAt: string;
  partNumber: string;
  myPrice: number;
  winningPrice: number;
  priceGap: number;
  competitorLabel: string;
  lostOrderId: string | null;
  lostQuantity: number | null;
  lostRevenue: number | null;
  lostAt: string | null;
}

export interface QuoteKpis {
  issued: number;
  converted: number;
  expired: number;
  conversionRate: number;
  avgTimeToDecisionMs: number;
}

export interface RfqKpis {
  invited: number;
  responded: number;
  won: number;
  lost: number;
  avgPriceGapWhenLost: number;
}
