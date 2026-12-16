import MockAdapter from 'axios-mock-adapter';
import apiClient from '@/lib/api/client';
import { supplierAnalyticsService } from './supplierAnalyticsService';

jest.mock('@/lib/api/auth', () => ({
  getAccessToken: () => null,
  clearSession: () => undefined,
}));

// Services route through the single underlying apiClient — mock that instance.
const mock = new MockAdapter(apiClient);

function envelope<T>(data: T) {
  return { success: true, message: 'ok', data };
}

const range = { from: '2026-04-01T00:00:00.000Z', to: '2026-04-28T23:59:59.999Z' };

describe('supplierAnalyticsService', () => {
  afterEach(() => {
    mock.reset();
  });

  describe('envelope unwrapping', () => {
    it('getMissedSalesKpis returns inner payload, not the envelope', async () => {
      const payload = {
        lostOrders: 7,
        lostRevenue: 1234.5,
        avgPriceGap: 4.2,
        exposureCount: 42,
        currency: 'USD',
      };
      mock.onGet('/supplier/analytics/missed-sales/kpis').reply(200, envelope(payload));

      const result = await supplierAnalyticsService.getMissedSalesKpis(range);

      expect(result).toEqual(payload);
      expect(result).not.toHaveProperty('success');
      expect(result).not.toHaveProperty('data');
    });

    it('getTimeSeries returns the array, not the envelope', async () => {
      const payload = [
        { date: '2026-04-01', lostOrders: 1, lostRevenue: 10, exposures: 3 },
        { date: '2026-04-02', lostOrders: 0, lostRevenue: 0, exposures: 5 },
      ];
      mock.onGet('/supplier/analytics/missed-sales/timeseries').reply(200, envelope(payload));

      const result = await supplierAnalyticsService.getTimeSeries(range);

      expect(Array.isArray(result)).toBe(true);
      expect(result).toEqual(payload);
    });

    it('getProductBreakdown returns the array, not the envelope', async () => {
      const payload = [
        { partNumber: 'P-1', exposures: 3, lostOrders: 1, avgPriceGap: 1.5, lostRevenue: 50 },
      ];
      mock.onGet('/supplier/analytics/missed-sales/products').reply(200, envelope(payload));

      const result = await supplierAnalyticsService.getProductBreakdown(range);

      expect(result).toEqual(payload);
    });

    it('getDetail returns the array, not the envelope', async () => {
      const payload = [
        {
          exposureId: 'e1',
          exposedAt: '2026-04-10T00:00:00.000Z',
          partNumber: 'P-1',
          myPrice: 10,
          winningPrice: 9,
          priceGap: 1,
          competitorLabel: 'Competitor A',
          lostOrderId: null,
          lostQuantity: null,
          lostRevenue: null,
          lostAt: null,
        },
      ];
      mock.onGet('/supplier/analytics/missed-sales/detail').reply(200, envelope(payload));

      const result = await supplierAnalyticsService.getDetail({ ...range, page: 1, pageSize: 50 });

      expect(result).toEqual(payload);
    });

    it('getQuoteKpis returns inner payload', async () => {
      const payload = {
        issued: 5,
        converted: 2,
        expired: 1,
        conversionRate: 0.4,
        avgTimeToDecisionMs: 86_400_000,
      };
      mock.onGet('/supplier/analytics/quotes/kpis').reply(200, envelope(payload));

      const result = await supplierAnalyticsService.getQuoteKpis(range);

      expect(result).toEqual(payload);
    });

    it('getRfqKpis returns inner payload', async () => {
      const payload = {
        invited: 10,
        responded: 7,
        won: 4,
        lost: 3,
        avgPriceGapWhenLost: 2.25,
      };
      mock.onGet('/supplier/analytics/rfq/kpis').reply(200, envelope(payload));

      const result = await supplierAnalyticsService.getRfqKpis(range);

      expect(result).toEqual(payload);
    });
  });

  describe('error handling', () => {
    it('throws when envelope.success is false', async () => {
      mock
        .onGet('/supplier/analytics/missed-sales/kpis')
        .reply(200, { success: false, message: 'Forbidden', data: null });

      await expect(supplierAnalyticsService.getMissedSalesKpis(range)).rejects.toThrow(
        'Forbidden',
      );
    });

    it('throws when envelope.data is null even with success=true', async () => {
      mock
        .onGet('/supplier/analytics/missed-sales/kpis')
        .reply(200, { success: true, message: 'no data', data: null });

      await expect(supplierAnalyticsService.getMissedSalesKpis(range)).rejects.toThrow();
    });
  });
});
