/**
 * Admin Quote Service
 * 
 * Service layer for all quote-related API calls.
 * Handles RFQ distribution, supplier responses, price finalization, and quote delivery.
 */

import axios from 'axios'; // used for axios.isAxiosError
import mainApi from '@/lib/api/mainApi';
import type {
  QuoteRecord,
  QuoteStatus,
  QuoteScenario,
  SupplierResponse,
  RfqDistributionBody,
  FinalizePricingBody,
  PaginatedQuotes,
  QuoteAnalytics,
} from '../types/admin.types';

export interface QuoteListFilters {
  status?: QuoteStatus;
  scenario?: QuoteScenario;
  search?: string;
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
}

export const adminQuoteService = {
  /**
   * List quotes with filters and pagination
   */
  async listQuotes(filters: QuoteListFilters = {}): Promise<PaginatedQuotes> {
    try {
      const params = {
        page: filters.page || 1,
        limit: filters.limit || 10,
        ...(filters.status && { status: filters.status }),
        ...(filters.scenario && { scenario: filters.scenario }),
        ...(filters.search && { search: filters.search }),
        ...(filters.from && { from: filters.from }),
        ...(filters.to && { to: filters.to }),
      };

      const response = await mainApi.get('/admin/quotes', { params });
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch quotes');
    }
  },

  /**
   * Get full quote record with line items and supplier responses
   */
  async getQuote(quoteId: string): Promise<QuoteRecord> {
    try {
      const response = await mainApi.get(`/admin/quotes/${quoteId}`);
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error('Quote not found');
        }
        if (error.response?.data?.message) {
          throw new Error(error.response.data.message);
        }
      }
      throw new Error('Failed to fetch quote details');
    }
  },

  /**
   * Distribute RFQ to selected suppliers
   */
  async distributeRfq(
    quoteId: string,
    body: RfqDistributionBody
  ): Promise<QuoteRecord> {
    try {
      const response = await mainApi.post(
        `/admin/quotes/${quoteId}/distribute-rfq`,
        body
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          throw new Error('RFQ already distributed for this quote');
        }
        if (error.response?.data?.message) {
          throw new Error(error.response.data.message);
        }
      }
      throw new Error('Failed to distribute RFQ');
    }
  },

  /**
   * Get supplier responses for a quote
   */
  async getSupplierResponses(quoteId: string): Promise<SupplierResponse[]> {
    try {
      const response = await mainApi.get(
        `/admin/quotes/${quoteId}/supplier-responses`
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch supplier responses');
    }
  },

  /**
   * Finalize pricing after reviewing supplier responses
   */
  async finalizePricing(
    quoteId: string,
    body: FinalizePricingBody
  ): Promise<QuoteRecord> {
    try {
      const response = await mainApi.patch(
        `/admin/quotes/${quoteId}/finalize`,
        body
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          throw new Error('Quote pricing already finalized');
        }
        if (error.response?.data?.message) {
          throw new Error(error.response.data.message);
        }
      }
      throw new Error('Failed to finalize pricing');
    }
  },

  /**
   * Send final quote to customer
   */
  async sendToCustomer(quoteId: string): Promise<QuoteRecord> {
    try {
      const response = await mainApi.post(
        `/admin/quotes/${quoteId}/send-to-customer`
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 409) {
          throw new Error('Quote already sent to customer');
        }
        if (error.response?.data?.message) {
          throw new Error(error.response.data.message);
        }
      }
      throw new Error('Failed to send quote to customer');
    }
  },

  /**
   * Update quote status manually
   */
  async updateStatus(quoteId: string, status: QuoteStatus): Promise<QuoteRecord> {
    try {
      const response = await mainApi.patch(
        `/admin/quotes/${quoteId}/status`,
        { status }
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to update quote status');
    }
  },

  /**
   * Get quote analytics
   */
  async getQuoteAnalytics(): Promise<QuoteAnalytics> {
    try {
      const response = await mainApi.get('/admin/quotes/analytics');
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Failed to fetch quote analytics');
    }
  },
};
