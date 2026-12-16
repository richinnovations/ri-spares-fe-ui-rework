import mainApi from '@/lib/api/mainApi';
import type { ApiResponse } from '@/features/admin/types/admin.types';
import type {
  MissedSalesKpis, TimeSeriesPoint, ProductBreakdownRow, DetailRow,
  QuoteKpis, RfqKpis,
} from '../types/analytics.types';

interface DateRange { from: string; to: string }

function unwrap<T>(envelope: ApiResponse<T>): T {
  if (!envelope.success || envelope.data === null || envelope.data === undefined) {
    throw new Error(envelope.message || 'Request failed');
  }
  return envelope.data;
}

export const supplierAnalyticsService = {
  async getMissedSalesKpis(range: DateRange): Promise<MissedSalesKpis> {
    const { data } = await mainApi.get<ApiResponse<MissedSalesKpis>>(
      '/supplier/analytics/missed-sales/kpis',
      { params: range },
    );
    return unwrap(data);
  },
  async getTimeSeries(range: DateRange): Promise<TimeSeriesPoint[]> {
    const { data } = await mainApi.get<ApiResponse<TimeSeriesPoint[]>>(
      '/supplier/analytics/missed-sales/timeseries',
      { params: range },
    );
    return unwrap(data);
  },
  async getProductBreakdown(range: DateRange): Promise<ProductBreakdownRow[]> {
    const { data } = await mainApi.get<ApiResponse<ProductBreakdownRow[]>>(
      '/supplier/analytics/missed-sales/products',
      { params: range },
    );
    return unwrap(data);
  },
  async getDetail(range: DateRange & { page?: number; pageSize?: number }): Promise<DetailRow[]> {
    const { data } = await mainApi.get<ApiResponse<DetailRow[]>>(
      '/supplier/analytics/missed-sales/detail',
      { params: range },
    );
    return unwrap(data);
  },
  // Fetches the CSV through the authenticated axios instance and triggers a
  // browser download. responseType: 'blob' bypasses ResponseInterceptor's JSON
  // envelope, so unwrap() is intentionally not used here.
  async downloadCsv(range: DateRange): Promise<void> {
    const r = await mainApi.get<Blob>('/supplier/analytics/missed-sales/export.csv', {
      params: range,
      responseType: 'blob',
    });
    const blobUrl = URL.createObjectURL(r.data);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `missed-sales-${range.from.slice(0, 10)}-${range.to.slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  },
  async getQuoteKpis(range: DateRange): Promise<QuoteKpis> {
    const { data } = await mainApi.get<ApiResponse<QuoteKpis>>(
      '/supplier/analytics/quotes/kpis',
      { params: range },
    );
    return unwrap(data);
  },
  async getRfqKpis(range: DateRange): Promise<RfqKpis> {
    const { data } = await mainApi.get<ApiResponse<RfqKpis>>(
      '/supplier/analytics/rfq/kpis',
      { params: range },
    );
    return unwrap(data);
  },
};
