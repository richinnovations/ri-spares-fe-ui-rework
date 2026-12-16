/**
 * Unit Tests for Admin Quote Service
 */

import axios from 'axios';
import { adminQuoteService } from '../adminQuoteService';
import type { QuoteStatus, QuoteScenario } from '../../types/admin.types';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('adminQuoteService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('listQuotes', () => {
    it('should fetch quotes with default filters', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            items: [],
            total: 0,
            page: 1,
            limit: 10,
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await adminQuoteService.listQuotes();

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/admin/quotes', {
        params: { page: 1, limit: 10 },
      });
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should fetch quotes with all filters', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            items: [],
            total: 0,
            page: 2,
            limit: 20,
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const filters = {
        status: 'PENDING_RFQ' as QuoteStatus,
        scenario: 'OUT_OF_STOCK' as QuoteScenario,
        search: 'test',
        page: 2,
        limit: 20,
        from: '2026-01-01',
        to: '2026-12-31',
      };

      const result = await adminQuoteService.listQuotes(filters);

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/admin/quotes', {
        params: filters,
      });
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should handle network errors', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      await expect(adminQuoteService.listQuotes()).rejects.toThrow('Failed to fetch quotes');
    });

    it('should handle API error responses', async () => {
      const errorResponse = {
        response: {
          data: {
            success: false,
            message: 'Unauthorized',
          },
        },
        isAxiosError: true,
      };

      mockedAxios.isAxiosError.mockReturnValue(true);
      mockedAxios.get.mockRejectedValueOnce(errorResponse);

      await expect(adminQuoteService.listQuotes()).rejects.toThrow('Unauthorized');
    });
  });

  describe('getQuote', () => {
    const quoteId = 'quote-123';

    it('should fetch quote successfully', async () => {
      const mockQuote = {
        id: quoteId,
        quoteNumber: 'Q-2026-001',
        status: 'PENDING_RFQ',
        scenario: 'OUT_OF_STOCK',
      };

      const mockResponse = {
        data: {
          success: true,
          data: mockQuote,
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await adminQuoteService.getQuote(quoteId);

      expect(mockedAxios.get).toHaveBeenCalledWith(`/api/admin/quotes/${quoteId}`);
      expect(result).toEqual(mockQuote);
    });

    it('should handle 404 not found', async () => {
      const errorResponse = {
        response: {
          status: 404,
        },
        isAxiosError: true,
      };

      mockedAxios.isAxiosError.mockReturnValue(true);
      mockedAxios.get.mockRejectedValueOnce(errorResponse);

      await expect(adminQuoteService.getQuote(quoteId)).rejects.toThrow('Quote not found');
    });

    it('should handle other errors', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      await expect(adminQuoteService.getQuote(quoteId)).rejects.toThrow(
        'Failed to fetch quote details'
      );
    });
  });

  describe('distributeRfq', () => {
    const quoteId = 'quote-123';
    const rfqBody = {
      lineItemIds: ['item-1', 'item-2'],
      supplierIds: ['supplier-1', 'supplier-2'],
      message: 'Urgent request',
    };

    it('should distribute RFQ successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: { id: quoteId, status: 'RFQ_SENT' },
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await adminQuoteService.distributeRfq(quoteId, rfqBody);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        `/api/admin/quotes/${quoteId}/distribute-rfq`,
        rfqBody
      );
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should handle 409 conflict (already distributed)', async () => {
      const errorResponse = {
        response: {
          status: 409,
        },
        isAxiosError: true,
      };

      mockedAxios.isAxiosError.mockReturnValue(true);
      mockedAxios.post.mockRejectedValueOnce(errorResponse);

      await expect(adminQuoteService.distributeRfq(quoteId, rfqBody)).rejects.toThrow(
        'RFQ already distributed for this quote'
      );
    });

    it('should handle other errors', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('Network error'));

      await expect(adminQuoteService.distributeRfq(quoteId, rfqBody)).rejects.toThrow(
        'Failed to distribute RFQ'
      );
    });
  });

  describe('getSupplierResponses', () => {
    const quoteId = 'quote-123';

    it('should fetch supplier responses successfully', async () => {
      const mockResponses = [
        { id: 'response-1', supplierId: 'supplier-1', totalPrice: '100.00' },
        { id: 'response-2', supplierId: 'supplier-2', totalPrice: '95.00' },
      ];

      const mockResponse = {
        data: {
          success: true,
          data: mockResponses,
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await adminQuoteService.getSupplierResponses(quoteId);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `/api/admin/quotes/${quoteId}/supplier-responses`
      );
      expect(result).toEqual(mockResponses);
    });

    it('should handle errors', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      await expect(adminQuoteService.getSupplierResponses(quoteId)).rejects.toThrow(
        'Failed to fetch supplier responses'
      );
    });
  });

  describe('finalizePricing', () => {
    const quoteId = 'quote-123';
    const pricingBody = {
      lineItems: [
        { lineItemId: 'item-1', finalPrice: 50, supplierId: 'supplier-1' },
        { lineItemId: 'item-2', finalPrice: 45, supplierId: 'supplier-2' },
      ],
      notes: 'Best prices selected',
    };

    it('should finalize pricing successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: { id: quoteId, status: 'FINALIZED' },
        },
      };

      mockedAxios.patch.mockResolvedValueOnce(mockResponse);

      const result = await adminQuoteService.finalizePricing(quoteId, pricingBody);

      expect(mockedAxios.patch).toHaveBeenCalledWith(
        `/api/admin/quotes/${quoteId}/finalize`,
        pricingBody
      );
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should handle 409 conflict (already finalized)', async () => {
      const errorResponse = {
        response: {
          status: 409,
        },
        isAxiosError: true,
      };

      mockedAxios.isAxiosError.mockReturnValue(true);
      mockedAxios.patch.mockRejectedValueOnce(errorResponse);

      await expect(adminQuoteService.finalizePricing(quoteId, pricingBody)).rejects.toThrow(
        'Quote pricing already finalized'
      );
    });

    it('should handle other errors', async () => {
      mockedAxios.patch.mockRejectedValueOnce(new Error('Network error'));

      await expect(adminQuoteService.finalizePricing(quoteId, pricingBody)).rejects.toThrow(
        'Failed to finalize pricing'
      );
    });
  });

  describe('sendToCustomer', () => {
    const quoteId = 'quote-123';

    it('should send quote to customer successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: { id: quoteId, status: 'DELIVERED' },
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await adminQuoteService.sendToCustomer(quoteId);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        `/api/admin/quotes/${quoteId}/send-to-customer`
      );
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should handle 409 conflict (already sent)', async () => {
      const errorResponse = {
        response: {
          status: 409,
        },
        isAxiosError: true,
      };

      mockedAxios.isAxiosError.mockReturnValue(true);
      mockedAxios.post.mockRejectedValueOnce(errorResponse);

      await expect(adminQuoteService.sendToCustomer(quoteId)).rejects.toThrow(
        'Quote already sent to customer'
      );
    });

    it('should handle other errors', async () => {
      mockedAxios.post.mockRejectedValueOnce(new Error('Network error'));

      await expect(adminQuoteService.sendToCustomer(quoteId)).rejects.toThrow(
        'Failed to send quote to customer'
      );
    });
  });

  describe('updateStatus', () => {
    const quoteId = 'quote-123';
    const newStatus: QuoteStatus = 'ADMIN_REVIEWING';

    it('should update status successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: { id: quoteId, status: newStatus },
        },
      };

      mockedAxios.patch.mockResolvedValueOnce(mockResponse);

      const result = await adminQuoteService.updateStatus(quoteId, newStatus);

      expect(mockedAxios.patch).toHaveBeenCalledWith(`/api/admin/quotes/${quoteId}/status`, {
        status: newStatus,
      });
      expect(result).toEqual(mockResponse.data.data);
    });

    it('should handle errors', async () => {
      mockedAxios.patch.mockRejectedValueOnce(new Error('Network error'));

      await expect(adminQuoteService.updateStatus(quoteId, newStatus)).rejects.toThrow(
        'Failed to update quote status'
      );
    });
  });

  describe('getQuoteAnalytics', () => {
    it('should fetch analytics successfully', async () => {
      const mockAnalytics = {
        totalQuotes: 100,
        pendingRfqs: 15,
        conversionRate: 0.75,
        avgSourcingTime: 48,
      };

      const mockResponse = {
        data: {
          success: true,
          data: mockAnalytics,
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockResponse);

      const result = await adminQuoteService.getQuoteAnalytics();

      expect(mockedAxios.get).toHaveBeenCalledWith('/api/admin/quotes/analytics');
      expect(result).toEqual(mockAnalytics);
    });

    it('should handle errors', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      await expect(adminQuoteService.getQuoteAnalytics()).rejects.toThrow(
        'Failed to fetch quote analytics'
      );
    });
  });
});
