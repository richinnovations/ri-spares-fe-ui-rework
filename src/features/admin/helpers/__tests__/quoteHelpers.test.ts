/**
 * Unit Tests for Quote Helper Functions
 */

import {
  formatQuoteStatus,
  getQuoteStatusColor,
  formatQuoteScenario,
  getScenarioColor,
  formatCurrency,
  validateRfqDistribution,
  validatePriceFinalization,
  calculateSubtotal,
  calculateGrandTotal,
  canDistributeRfq,
  canFinalizePricing,
  canSendToCustomer,
  isQuoteExpired,
  getExpiryDaysRemaining,
  isQuoteExpiringSoon,
  formatQuoteDate,
  formatQuoteDateTime,
  getOutOfStockItems,
  getInStockItems,
  hasOutOfStockItems,
  getQuoteStatusDescription,
  getNextAction,
} from '../quoteHelpers';
import type { QuoteStatus, QuoteScenario, QuoteLineItem } from '../../types/admin.types';

describe('quoteHelpers', () => {
  describe('formatQuoteStatus', () => {
    it('should format all quote statuses correctly', () => {
      expect(formatQuoteStatus('GENERATED')).toBe('Generated');
      expect(formatQuoteStatus('PENDING_RFQ')).toBe('Pending RFQ');
      expect(formatQuoteStatus('RFQ_SENT')).toBe('RFQ Sent');
      expect(formatQuoteStatus('SUPPLIER_RESPONDED')).toBe('Supplier Responded');
      expect(formatQuoteStatus('ADMIN_REVIEWING')).toBe('Admin Reviewing');
      expect(formatQuoteStatus('FINALIZED')).toBe('Finalized');
      expect(formatQuoteStatus('DELIVERED')).toBe('Delivered');
      expect(formatQuoteStatus('AWAITING_CUSTOMER')).toBe('Awaiting Customer');
      expect(formatQuoteStatus('ACCEPTED')).toBe('Accepted');
      expect(formatQuoteStatus('REJECTED')).toBe('Rejected');
      expect(formatQuoteStatus('EXPIRED')).toBe('Expired');
      expect(formatQuoteStatus('FAILED')).toBe('Failed');
    });
  });

  describe('getQuoteStatusColor', () => {
    it('should return correct colors for statuses', () => {
      expect(getQuoteStatusColor('PENDING_RFQ')).toBe('orange');
      expect(getQuoteStatusColor('ACCEPTED')).toBe('green');
      expect(getQuoteStatusColor('REJECTED')).toBe('red');
      expect(getQuoteStatusColor('EXPIRED')).toBe('gray');
    });
  });

  describe('formatQuoteScenario', () => {
    it('should format all scenarios correctly', () => {
      expect(formatQuoteScenario('IN_STOCK')).toBe('In Stock');
      expect(formatQuoteScenario('OUT_OF_STOCK')).toBe('Out of Stock');
      expect(formatQuoteScenario('PARTIAL')).toBe('Partial');
    });
  });

  describe('getScenarioColor', () => {
    it('should return correct colors for scenarios', () => {
      expect(getScenarioColor('IN_STOCK')).toBe('green');
      expect(getScenarioColor('OUT_OF_STOCK')).toBe('red');
      expect(getScenarioColor('PARTIAL')).toBe('orange');
    });
  });

  describe('formatCurrency', () => {
    it('should format currency correctly', () => {
      expect(formatCurrency('100.50', 'USD')).toBe('$100.50');
      expect(formatCurrency(100.5, 'USD')).toBe('$100.50');
      expect(formatCurrency('1000', 'USD')).toBe('$1,000.00');
    });

    it('should handle invalid amounts', () => {
      expect(formatCurrency('invalid', 'USD')).toBe('-');
      expect(formatCurrency(NaN, 'USD')).toBe('-');
    });
  });

  describe('validateRfqDistribution', () => {
    it('should validate valid RFQ distribution', () => {
      const data = {
        lineItemIds: ['item-1', 'item-2'],
        supplierIds: ['supplier-1'],
        message: 'Test message',
      };

      const result = validateRfqDistribution(data);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty line items', () => {
      const data = {
        lineItemIds: [],
        supplierIds: ['supplier-1'],
      };

      const result = validateRfqDistribution(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('At least one item must be selected for RFQ');
    });

    it('should reject empty suppliers', () => {
      const data = {
        lineItemIds: ['item-1'],
        supplierIds: [],
      };

      const result = validateRfqDistribution(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('At least one supplier must be selected');
    });

    it('should reject message over 1000 characters', () => {
      const data = {
        lineItemIds: ['item-1'],
        supplierIds: ['supplier-1'],
        message: 'a'.repeat(1001),
      };

      const result = validateRfqDistribution(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Message must be 1000 characters or less');
    });
  });

  describe('validatePriceFinalization', () => {
    it('should validate valid price finalization', () => {
      const data = {
        lineItems: [
          { lineItemId: 'item-1', finalPrice: 50, supplierId: 'supplier-1' },
          { lineItemId: 'item-2', finalPrice: 45 },
        ],
        notes: 'Test notes',
      };

      const result = validatePriceFinalization(data);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject empty line items', () => {
      const data = {
        lineItems: [],
      };

      const result = validatePriceFinalization(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('At least one line item must be priced');
    });

    it('should reject zero or negative prices', () => {
      const data = {
        lineItems: [
          { lineItemId: 'item-1', finalPrice: 0 },
          { lineItemId: 'item-2', finalPrice: -10 },
        ],
      };

      const result = validatePriceFinalization(data);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject notes over 1000 characters', () => {
      const data = {
        lineItems: [{ lineItemId: 'item-1', finalPrice: 50 }],
        notes: 'a'.repeat(1001),
      };

      const result = validatePriceFinalization(data);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Notes must be 1000 characters or less');
    });
  });

  describe('calculateSubtotal', () => {
    it('should calculate subtotal correctly', () => {
      const lineItems: QuoteLineItem[] = [
        {
          id: '1',
          quoteId: 'q1',
          partNumber: 'P1',
          quantity: 2,
          quotedPrice: '50.00',
          inStock: true,
          availableQty: 10,
        },
        {
          id: '2',
          quoteId: 'q1',
          partNumber: 'P2',
          quantity: 3,
          quotedPrice: '30.00',
          inStock: true,
          availableQty: 5,
        },
      ];

      const result = calculateSubtotal(lineItems);
      expect(result).toBe(190); // (2 * 50) + (3 * 30)
    });

    it('should handle items without prices', () => {
      const lineItems: QuoteLineItem[] = [
        {
          id: '1',
          quoteId: 'q1',
          partNumber: 'P1',
          quantity: 2,
          inStock: false,
          availableQty: 0,
        },
      ];

      const result = calculateSubtotal(lineItems);
      expect(result).toBe(0);
    });
  });

  describe('calculateGrandTotal', () => {
    it('should calculate grand total correctly', () => {
      const result = calculateGrandTotal(100, 10, 5);
      expect(result).toBe(115);
    });

    it('should handle zero tax and shipping', () => {
      const result = calculateGrandTotal(100);
      expect(result).toBe(100);
    });
  });

  describe('canDistributeRfq', () => {
    it('should return true for PENDING_RFQ status', () => {
      expect(canDistributeRfq('PENDING_RFQ')).toBe(true);
    });

    it('should return false for other statuses', () => {
      expect(canDistributeRfq('RFQ_SENT')).toBe(false);
      expect(canDistributeRfq('FINALIZED')).toBe(false);
    });
  });

  describe('canFinalizePricing', () => {
    it('should return true for SUPPLIER_RESPONDED and ADMIN_REVIEWING', () => {
      expect(canFinalizePricing('SUPPLIER_RESPONDED')).toBe(true);
      expect(canFinalizePricing('ADMIN_REVIEWING')).toBe(true);
    });

    it('should return false for other statuses', () => {
      expect(canFinalizePricing('PENDING_RFQ')).toBe(false);
      expect(canFinalizePricing('FINALIZED')).toBe(false);
    });
  });

  describe('canSendToCustomer', () => {
    it('should return true for FINALIZED status', () => {
      expect(canSendToCustomer('FINALIZED')).toBe(true);
    });

    it('should return false for other statuses', () => {
      expect(canSendToCustomer('PENDING_RFQ')).toBe(false);
      expect(canSendToCustomer('DELIVERED')).toBe(false);
    });
  });

  describe('isQuoteExpired', () => {
    it('should return true for past dates', () => {
      const pastDate = new Date('2020-01-01').toISOString();
      expect(isQuoteExpired(pastDate)).toBe(true);
    });

    it('should return false for future dates', () => {
      const futureDate = new Date('2030-01-01').toISOString();
      expect(isQuoteExpired(futureDate)).toBe(false);
    });

    it('should return false for undefined', () => {
      expect(isQuoteExpired(undefined)).toBe(false);
    });
  });

  describe('getExpiryDaysRemaining', () => {
    it('should calculate days remaining correctly', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const result = getExpiryDaysRemaining(tomorrow.toISOString());
      expect(result).toBe(1);
    });

    it('should return negative for past dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const result = getExpiryDaysRemaining(yesterday.toISOString());
      expect(result).toBeLessThan(0);
    });

    it('should return null for undefined', () => {
      expect(getExpiryDaysRemaining(undefined)).toBeNull();
    });
  });

  describe('isQuoteExpiringSoon', () => {
    it('should return true for dates within 2 days', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      expect(isQuoteExpiringSoon(tomorrow.toISOString())).toBe(true);
    });

    it('should return false for dates beyond 2 days', () => {
      const future = new Date();
      future.setDate(future.getDate() + 5);
      expect(isQuoteExpiringSoon(future.toISOString())).toBe(false);
    });

    it('should return false for past dates', () => {
      const past = new Date('2020-01-01').toISOString();
      expect(isQuoteExpiringSoon(past)).toBe(false);
    });
  });

  describe('formatQuoteDate', () => {
    it('should format date correctly', () => {
      const date = '2026-04-11T10:00:00Z';
      const result = formatQuoteDate(date);
      expect(result).toMatch(/Apr/);
      expect(result).toMatch(/11/);
      expect(result).toMatch(/2026/);
    });

    it('should return "-" for invalid dates', () => {
      expect(formatQuoteDate(undefined)).toBe('-');
      expect(formatQuoteDate('invalid')).toBe('-');
    });
  });

  describe('formatQuoteDateTime', () => {
    it('should format datetime correctly', () => {
      const date = '2026-04-11T10:30:00Z';
      const result = formatQuoteDateTime(date);
      expect(result).toMatch(/Apr/);
      expect(result).toMatch(/11/);
      expect(result).toMatch(/2026/);
    });

    it('should return "-" for invalid dates', () => {
      expect(formatQuoteDateTime(undefined)).toBe('-');
    });
  });

  describe('getOutOfStockItems', () => {
    it('should filter out-of-stock items', () => {
      const lineItems: QuoteLineItem[] = [
        {
          id: '1',
          quoteId: 'q1',
          partNumber: 'P1',
          quantity: 1,
          inStock: true,
          availableQty: 10,
        },
        {
          id: '2',
          quoteId: 'q1',
          partNumber: 'P2',
          quantity: 1,
          inStock: false,
          availableQty: 0,
        },
        {
          id: '3',
          quoteId: 'q1',
          partNumber: 'P3',
          quantity: 1,
          inStock: true,
          availableQty: 0,
        },
      ];

      const result = getOutOfStockItems(lineItems);
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('2');
      expect(result[1].id).toBe('3');
    });
  });

  describe('getInStockItems', () => {
    it('should filter in-stock items', () => {
      const lineItems: QuoteLineItem[] = [
        {
          id: '1',
          quoteId: 'q1',
          partNumber: 'P1',
          quantity: 1,
          inStock: true,
          availableQty: 10,
        },
        {
          id: '2',
          quoteId: 'q1',
          partNumber: 'P2',
          quantity: 1,
          inStock: false,
          availableQty: 0,
        },
      ];

      const result = getInStockItems(lineItems);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });
  });

  describe('hasOutOfStockItems', () => {
    it('should return true when out-of-stock items exist', () => {
      const lineItems: QuoteLineItem[] = [
        {
          id: '1',
          quoteId: 'q1',
          partNumber: 'P1',
          quantity: 1,
          inStock: false,
          availableQty: 0,
        },
      ];

      expect(hasOutOfStockItems(lineItems)).toBe(true);
    });

    it('should return false when all items are in stock', () => {
      const lineItems: QuoteLineItem[] = [
        {
          id: '1',
          quoteId: 'q1',
          partNumber: 'P1',
          quantity: 1,
          inStock: true,
          availableQty: 10,
        },
      ];

      expect(hasOutOfStockItems(lineItems)).toBe(false);
    });
  });

  describe('getQuoteStatusDescription', () => {
    it('should return descriptions for all statuses', () => {
      expect(getQuoteStatusDescription('GENERATED')).toBeTruthy();
      expect(getQuoteStatusDescription('PENDING_RFQ')).toBeTruthy();
      expect(getQuoteStatusDescription('FINALIZED')).toBeTruthy();
    });
  });

  describe('getNextAction', () => {
    it('should return next actions for all statuses', () => {
      expect(getNextAction('PENDING_RFQ')).toBe('Distribute RFQ to suppliers');
      expect(getNextAction('FINALIZED')).toBe('Send quote to customer');
      expect(getNextAction('ACCEPTED')).toBe('Process order');
    });
  });
});
