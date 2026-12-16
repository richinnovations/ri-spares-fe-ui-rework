import MockAdapter from 'axios-mock-adapter';
import apiClient from '@/lib/api/client';
import { catalogService } from '../catalogService';

jest.mock('@/lib/api/auth', () => ({
  getAccessToken: () => 'test-token',
  clearSession: () => undefined,
}));

// catalogService routes through the single underlying apiClient (server preset).
const mock = new MockAdapter(apiClient);

describe('catalogService', () => {
  afterEach(() => mock.reset());

  describe('getMarketCategories', () => {
    it('GETs /catalog/categories with the given params and unwraps ApiResponse.data', async () => {
      mock.onGet('/catalog/categories').reply(200, {
        success: true,
        message: 'ok',
        data: {
          scope: 'market',
          computedAt: '2026-07-29T00:00:00.000Z',
          categories: [
            {
              genericArticleId: 1,
              name: 'Brake Pads',
              groupName: 'Brakes',
              groupSlug: 'brakes',
              imageUrl: null,
              inStockItems: 10,
              distinctParts: 3,
              minPrice: '499.00',
              currency: 'INR',
            },
          ],
        },
      });

      const res = await catalogService.getMarketCategories({ limit: 20, includeEmpty: false });

      expect(mock.history.get[0].params).toEqual({ limit: 20, includeEmpty: false });
      expect(res.scope).toBe('market');
      expect(res.categories).toHaveLength(1);
      expect(res.categories[0].name).toBe('Brake Pads');
    });

    it('defaults to an empty params object', async () => {
      mock.onGet('/catalog/categories').reply(200, {
        success: true,
        message: 'ok',
        data: { scope: 'market', computedAt: null, categories: [] },
      });

      await catalogService.getMarketCategories();

      expect(mock.history.get[0].params).toEqual({});
    });
  });

  describe('getGarageCategories', () => {
    it('GETs /catalog/categories/garage and unwraps ApiResponse.data', async () => {
      mock.onGet('/catalog/categories/garage').reply(200, {
        success: true,
        message: 'ok',
        data: {
          scope: 'garage',
          computedAt: '2026-07-29T00:00:00.000Z',
          vehicles: [{ id: 'v1', label: '2018 Alfa Romeo Giulia', linkageTargetId: 999 }],
          categories: [],
        },
      });

      const res = await catalogService.getGarageCategories({ limit: 10 });

      expect(mock.history.get[0].params).toEqual({ limit: 10 });
      expect(res.scope).toBe('garage');
      expect(res.vehicles?.[0].label).toBe('2018 Alfa Romeo Giulia');
    });

    it('surfaces the degraded/no_vehicles fallback shape unchanged', async () => {
      mock.onGet('/catalog/categories/garage').reply(200, {
        success: true,
        message: 'ok',
        data: {
          scope: 'market',
          degraded: true,
          fallback: 'no_vehicles',
          computedAt: null,
          categories: [],
        },
      });

      const res = await catalogService.getGarageCategories();

      expect(res.degraded).toBe(true);
      expect(res.fallback).toBe('no_vehicles');
    });
  });

  describe('getCategoryParts', () => {
    it('GETs /catalog/categories/:gaId/parts, joins ltids/types and coerces booleans', async () => {
      mock.onGet('/catalog/categories/12345/parts').reply(200, {
        success: true,
        message: 'ok',
        data: {
          category: {
            genericArticleId: 12345,
            name: 'Brake Pads',
            groupName: 'Brakes',
            groupSlug: 'brakes',
            imageUrl: null,
          },
          fitmentAvailable: true,
          counts: { inStock: 1, total: 2 },
          parts: [],
        },
      });

      const res = await catalogService.getCategoryParts(12345, {
        linkageTargetIds: [111, 222],
        linkageTargetTypes: ['garage', 'garage'],
        fit: 'fits',
        includeOutOfStock: true,
        condition: 'NEW',
        sort: 'price_asc',
      });

      // UI 'price_asc' maps onto the server's wire vocabulary as 'price' —
      // see the sort-mapping tests below for full UI -> wire coverage.
      expect(mock.history.get[0].params).toEqual({
        linkageTargetIds: '111,222',
        linkageTargetTypes: 'garage,garage',
        fit: 'fits',
        includeOutOfStock: true,
        condition: 'NEW',
        sort: 'price',
      });
      expect(res.category.genericArticleId).toBe(12345);
      expect(res.counts).toEqual({ inStock: 1, total: 2 });
    });

    it('supports a string category id and omits empty ltids/types', async () => {
      mock.onGet('/catalog/categories/abc/parts').reply(200, {
        success: true,
        message: 'ok',
        data: {
          category: { genericArticleId: 1, name: 'x', groupName: null, groupSlug: null, imageUrl: null },
          fitmentAvailable: false,
          counts: { inStock: 0, total: 0 },
          parts: [],
        },
      });

      await catalogService.getCategoryParts('abc');

      const params = mock.history.get[0].params;
      expect(params.linkageTargetIds).toBeUndefined();
      expect(params.linkageTargetTypes).toBeUndefined();
    });

    // FE↔server sort vocabulary mapping (finding: FE UI sort values didn't
    // match the server's CategoryPartsQueryDto.sort @IsIn whitelist, so every
    // load 400'd). catalogService is the layer that serializes params onto
    // the wire, so it owns the UI -> wire translation.
    describe('sort mapping (UI -> wire)', () => {
      const replyEmpty = (gaId: number | string) => {
        mock.onGet(`/catalog/categories/${gaId}/parts`).reply(200, {
          success: true,
          message: 'ok',
          data: {
            category: { genericArticleId: 1, name: 'x', groupName: null, groupSlug: null, imageUrl: null },
            fitmentAvailable: false,
            counts: { inStock: 0, total: 0 },
            parts: [],
          },
        });
      };

      it("omits the sort param entirely for UI 'best' (server default applies)", async () => {
        replyEmpty(1);

        await catalogService.getCategoryParts(1, { sort: 'best' });

        expect(mock.history.get[0].params.sort).toBeUndefined();
      });

      it("maps UI 'price_asc' to wire 'price'", async () => {
        replyEmpty(2);

        await catalogService.getCategoryParts(2, { sort: 'price_asc' });

        expect(mock.history.get[0].params.sort).toBe('price');
      });

      it("maps UI 'price_desc' to wire 'price_desc' (passes through unchanged)", async () => {
        replyEmpty(3);

        await catalogService.getCategoryParts(3, { sort: 'price_desc' });

        expect(mock.history.get[0].params.sort).toBe('price_desc');
      });
    });
  });
});
