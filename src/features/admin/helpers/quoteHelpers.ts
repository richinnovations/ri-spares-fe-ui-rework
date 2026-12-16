/**
 * Quote Helper Functions
 *
 * Utility functions for quote status formatting, validation, calculations,
 * and display — plus product-aggregation lifecycle helpers used by the
 * "By Product" view.
 */

import type {
  QuoteStatus,
  QuoteScenario,
  RfqDistributionBody,
  FinalizePricingBody,
  QuoteRecord,
  QuoteLineItem,
  AggregatableGroup,
  AggregatedRfqDetail,
  AggregatedRfqSummary,
} from '../types/admin.types';

// ════════════════════════════════════════════════════════════════════════════
// QUOTE-LEVEL HELPERS (per-customer-quote view)
// ════════════════════════════════════════════════════════════════════════════

/**
 * Format quote status for display
 */
export function formatQuoteStatus(status: QuoteStatus): string {
  const labels: Record<QuoteStatus, string> = {
    GENERATED: 'Generated',
    PENDING_RFQ: 'Pending RFQ',
    RFQ_SENT: 'RFQ Sent',
    SUPPLIER_RESPONDED: 'Supplier Responded',
    ADMIN_REVIEWING: 'Admin Reviewing',
    FINALIZED: 'Finalized',
    DELIVERED: 'Delivered',
    AWAITING_CUSTOMER: 'Awaiting Customer',
    ACCEPTED: 'Accepted',
    REJECTED: 'Rejected',
    EXPIRED: 'Expired',
    FAILED: 'Failed',
    PDF_GENERATED: 'PDF Generated',
    EMAIL_SENT: 'Email Sent',
    PARTIAL_QUOTED: 'Partial Quoted',
  };
  return labels[status];
}

/**
 * Get color for quote status badge
 */
export function getQuoteStatusColor(status: QuoteStatus): string {
  const colors: Record<QuoteStatus, string> = {
    GENERATED: 'blue',
    PENDING_RFQ: 'orange',
    RFQ_SENT: 'blue',
    SUPPLIER_RESPONDED: 'purple',
    ADMIN_REVIEWING: 'yellow',
    FINALIZED: 'cyan',
    DELIVERED: 'teal',
    AWAITING_CUSTOMER: 'indigo',
    ACCEPTED: 'green',
    REJECTED: 'red',
    EXPIRED: 'gray',
    FAILED: 'red',
    PDF_GENERATED: 'blue',
    EMAIL_SENT: 'teal',
    PARTIAL_QUOTED: 'violet',
  };
  return colors[status];
}

/**
 * Format quote scenario for display
 */
export function formatQuoteScenario(scenario: QuoteScenario): string {
  const labels: Record<QuoteScenario, string> = {
    IN_STOCK: 'In Stock',
    OUT_OF_STOCK: 'Out of Stock',
    PARTIAL: 'Partial',
  };
  return labels[scenario];
}

/**
 * Get color for quote scenario badge
 */
export function getScenarioColor(scenario: QuoteScenario): string {
  const colors: Record<QuoteScenario, string> = {
    IN_STOCK: 'green',
    OUT_OF_STOCK: 'red',
    PARTIAL: 'orange',
  };
  return colors[scenario];
}

/**
 * Format currency amount for display
 */
export function formatCurrency(
  amount: string | number,
  currency: string = 'USD',
): string {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(numAmount)) return '-';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(numAmount);
}

/**
 * Validate RFQ distribution data
 */
export function validateRfqDistribution(data: RfqDistributionBody): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!data.lineItemIds || data.lineItemIds.length === 0) {
    errors.push('At least one item must be selected for RFQ');
  }
  if (!data.supplierIds || data.supplierIds.length === 0) {
    errors.push('At least one supplier must be selected');
  }
  if (data.message && data.message.length > 1000) {
    errors.push('Message must be 1000 characters or less');
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Validate price finalization data
 */
export function validatePriceFinalization(data: FinalizePricingBody): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!data.lines || data.lines.length === 0) {
    errors.push('At least one line item must be priced');
  }
  data.lines?.forEach((line, index) => {
    const label = `Line ${index + 1}`;
    if (!line.rfqLineItemId) {
      errors.push(`${label} is missing the RFQ line item ID`);
    }
    if (!line.selectedSupplierId) {
      errors.push(`${label} must have a supplier selected`);
    }
    const finalPrice = parseFloat(line.adminFinalPrice);
    if (isNaN(finalPrice) || finalPrice <= 0) {
      errors.push(`${label} must have a positive final price`);
    }
    const supplierPrice = parseFloat(line.selectedSupplierPrice);
    if (isNaN(supplierPrice) || supplierPrice < 0) {
      errors.push(`${label} has an invalid supplier price`);
    }
  });
  return { valid: errors.length === 0, errors };
}

/**
 * Calculate subtotal from line items
 */
export function calculateSubtotal(lineItems: QuoteLineItem[]): number {
  return lineItems.reduce((sum, item) => {
    if (!item.quotedPrice) return sum;
    const price = parseFloat(item.quotedPrice);
    if (isNaN(price)) return sum;
    return sum + price * item.quantity;
  }, 0);
}

/**
 * Calculate grand total
 */
export function calculateGrandTotal(
  subtotal: number,
  tax: number = 0,
  shipping: number = 0,
): number {
  return subtotal + tax + shipping;
}

/**
 * Check if quote can have RFQ distributed
 */
export function canDistributeRfq(status: QuoteStatus): boolean {
  return status === 'PENDING_RFQ';
}

/**
 * Check if quote pricing can be finalized
 */
export function canFinalizePricing(status: QuoteStatus): boolean {
  return status === 'SUPPLIER_RESPONDED' || status === 'ADMIN_REVIEWING';
}

/**
 * Check if quote can be sent to customer
 */
export function canSendToCustomer(status: QuoteStatus): boolean {
  return status === 'FINALIZED';
}

/**
 * Check if quote is expired
 */
export function isQuoteExpired(expiresAt?: string): boolean {
  if (!expiresAt) return false;
  try {
    const expiry = new Date(expiresAt);
    const now = new Date();
    return expiry < now;
  } catch {
    return false;
  }
}

/**
 * Get days remaining until quote expiry
 */
export function getExpiryDaysRemaining(expiresAt?: string): number | null {
  if (!expiresAt) return null;
  try {
    const expiry = new Date(expiresAt);
    const now = new Date();
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  } catch {
    return null;
  }
}

/**
 * Check if quote is expiring soon (within 2 days)
 */
export function isQuoteExpiringSoon(expiresAt?: string): boolean {
  if (!expiresAt) return false;
  const daysRemaining = getExpiryDaysRemaining(expiresAt);
  return daysRemaining !== null && daysRemaining > 0 && daysRemaining <= 2;
}

/**
 * Format date for display
 */
export function formatQuoteDate(dateString?: string): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '-';
  }
}

/**
 * Format date with time for display
 */
export function formatQuoteDateTime(dateString?: string): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

/**
 * Get out-of-stock line items
 */
export const getOutOfStockItems = (quote: QuoteRecord): QuoteLineItem[] => {
  if (quote.scenario !== 'OUT_OF_STOCK') return [];
  return quote.lineItems ?? [];
};

/**
 * Get in-stock line items
 */
export const getInStockItems = (quote: QuoteRecord): QuoteLineItem[] => {
  if (quote.scenario !== 'IN_STOCK') return [];
  return quote.lineItems ?? [];
};

/**
 * Check if quote has any out-of-stock items
 */
export function hasOutOfStockItems(quote: QuoteRecord): boolean {
  return getOutOfStockItems(quote).length > 0;
}

export function hasInStockItems(quote: QuoteRecord): boolean {
  return getInStockItems(quote).length > 0;
}

/**
 * Get quote status description for timeline
 */
export function getQuoteStatusDescription(status: QuoteStatus): string {
  const descriptions: Record<QuoteStatus, string> = {
    GENERATED: 'Quote has been generated',
    PENDING_RFQ: 'Waiting for RFQ distribution to suppliers',
    RFQ_SENT: 'RFQ has been sent to suppliers',
    SUPPLIER_RESPONDED: 'Suppliers have responded to RFQ',
    ADMIN_REVIEWING: 'Admin is reviewing supplier responses',
    FINALIZED: 'Pricing has been finalized',
    DELIVERED: 'Quote has been delivered to customer',
    AWAITING_CUSTOMER: 'Waiting for customer response',
    ACCEPTED: 'Customer has accepted the quote',
    REJECTED: 'Customer has rejected the quote',
    EXPIRED: 'Quote has expired',
    FAILED: 'Quote generation or delivery failed',
    PDF_GENERATED: 'Quote PDF has been generated',
    EMAIL_SENT: 'Quote email has been sent',
    PARTIAL_QUOTED: 'Partial quote has been sent',
  };
  return descriptions[status];
}

/**
 * Get next action for quote based on status
 */
export function getNextAction(status: QuoteStatus): string {
  const actions: Record<QuoteStatus, string> = {
    GENERATED: 'Review quote details',
    PENDING_RFQ: 'Distribute RFQ to suppliers',
    RFQ_SENT: 'Wait for supplier responses',
    SUPPLIER_RESPONDED: 'Review supplier responses',
    ADMIN_REVIEWING: 'Finalize pricing',
    FINALIZED: 'Send quote to customer',
    DELIVERED: 'Wait for customer response',
    AWAITING_CUSTOMER: 'Follow up with customer',
    ACCEPTED: 'Process order',
    REJECTED: 'Archive quote',
    EXPIRED: 'Archive or regenerate quote',
    FAILED: 'Retry or contact support',
    PDF_GENERATED: 'Send to customer',
    EMAIL_SENT: 'Wait for customer response',
    PARTIAL_QUOTED: 'Process remaining items',
  };
  return actions[status];
}

// ════════════════════════════════════════════════════════════════════════════
// PRODUCT-AGGREGATION HELPERS (by-product / aggregated-RFQ view)
// ════════════════════════════════════════════════════════════════════════════

/** Lifecycle of an aggregated product. Drives the action panel + actions. */
export type ProductStatus =
  | 'PENDING' // not yet sent to suppliers
  | 'RFQ_SENT' // RFQ created, no responses yet
  | 'RESPONDED' // at least one supplier responded
  | 'FINALIZED' // admin selected supplier & set price
  | 'DELIVERED'; // customer quotes have been delivered

export function formatProductStatus(status: ProductStatus): string {
  const labels: Record<ProductStatus, string> = {
    PENDING: 'Pending',
    RFQ_SENT: 'RFQ Sent',
    RESPONDED: 'Responded',
    FINALIZED: 'Finalized',
    DELIVERED: 'Delivered',
  };
  return labels[status];
}

export function getProductStatusColor(status: ProductStatus): string {
  const colors: Record<ProductStatus, string> = {
    PENDING: 'orange',
    RFQ_SENT: 'blue',
    RESPONDED: 'purple',
    FINALIZED: 'cyan',
    DELIVERED: 'teal',
  };
  return colors[status];
}

export function getProductStatusDescription(status: ProductStatus): string {
  const descriptions: Record<ProductStatus, string> = {
    PENDING: 'Waiting for RFQ distribution to suppliers',
    RFQ_SENT: 'RFQ has been sent. Waiting for supplier responses.',
    RESPONDED: 'Suppliers have responded. Ready to finalize pricing.',
    FINALIZED: 'Pricing finalized. Customer quotes are being delivered.',
    DELIVERED: 'Customer quotes have been delivered.',
  };
  return descriptions[status];
}

export function getProductNextAction(status: ProductStatus): string {
  const actions: Record<ProductStatus, string> = {
    PENDING: 'Distribute RFQ to suppliers',
    RFQ_SENT: 'Wait for supplier responses',
    RESPONDED: 'Review responses and finalize pricing',
    FINALIZED: 'Customer delivery in progress',
    DELIVERED: 'No further action needed',
  };
  return actions[status];
}

export function canDistributeProductRfq(status: ProductStatus): boolean {
  return status === 'PENDING';
}

export function canFinalizeProductPricing(status: ProductStatus): boolean {
  return status === 'RESPONDED';
}

/**
 * Build the visible identity for a product (name + part number).
 */
export function formatProductIdentity(product: {
  partName: string | null;
  partNumber: string | null;
}): string {
  if (product.partName && product.partNumber) {
    return `${product.partName} (${product.partNumber})`;
  }
  return product.partName ?? product.partNumber ?? 'Unknown Part';
}

/**
 * Map an AggregatableGroup (PENDING-state input) to a uniform shape used by
 * the detail page so PENDING and post-RFQ flows can share components.
 */
export interface UnifiedProductView {
  partNumber: string | null;
  partName: string | null;
  catalogItemId: string | null;
  totalQuantity: number;
  contributors: Array<{
    quoteLineItemId: string;
    quoteId: string;
    quoteNumber: string;
    customerId: string | null;
    customerName: string | null;
    customerEmail: string;
    quantity: number;
    requestedAt: string | null;
  }>;
}

export function unifyFromGroup(group: AggregatableGroup): UnifiedProductView {
  return {
    partNumber: group.partNumber,
    partName: group.partName,
    catalogItemId: group.catalogItemId,
    totalQuantity: group.totalQuantity,
    contributors: group.contributors.map((c) => ({
      quoteLineItemId: c.quoteLineItemId,
      quoteId: c.quoteId,
      quoteNumber: c.quoteNumber,
      customerId: c.customerId,
      customerName: c.customerName,
      customerEmail: c.customerEmail,
      quantity: c.quantity,
      requestedAt: c.requestedAt,
    })),
  };
}

export function unifyFromRfq(rfq: AggregatedRfqDetail): UnifiedProductView {
  // For aggregated RFQs created from a single product (the only path we
  // build today), the RFQ has exactly one line item. Take the first.
  const line = rfq.lineItems[0];
  if (!line) {
    return {
      partNumber: null,
      partName: null,
      catalogItemId: null,
      totalQuantity: 0,
      contributors: [],
    };
  }

  return {
    partNumber: line.partNumber,
    partName: line.partName,
    catalogItemId: null,
    totalQuantity: line.totalQuantity,
    contributors: line.allocations.map((a) => ({
      quoteLineItemId: a.quoteLineItemId,
      quoteId: a.quoteId,
      quoteNumber: a.quote.quoteNumber,
      customerId: a.quote.user.id,
      customerName: a.quote.user.fullName,
      customerEmail: a.quote.user.email,
      quantity: a.quantity,
      requestedAt: null,
    })),
  };
}

export interface UnifiedProductLine extends UnifiedProductView {
  rfqLineItemId: string;
  selectedSupplierId: string | null;
  adminFinalPrice: string | null;
  responses: AggregatedRfqDetail['lineItems'][number]['responses'];
  finalizations: AggregatedRfqDetail['lineItems'][number]['finalizations']; 
}

export function unifyAllFromRfq(
  rfq: AggregatedRfqDetail,
): UnifiedProductLine[] {
  return rfq.lineItems.map((line) => ({
    rfqLineItemId: line.id,
    partNumber: line.partNumber,
    partName: line.partName,
    catalogItemId: null,
    totalQuantity: line.totalQuantity,
    selectedSupplierId: line.selectedSupplierId,
    adminFinalPrice: line.adminFinalPrice,
    responses: line.responses,
    finalizations: line.finalizations,
    contributors: line.allocations.map((a) => ({
      quoteLineItemId: a.quoteLineItemId,
      quoteId: a.quoteId,
      quoteNumber: a.quote.quoteNumber,
      customerId: a.quote.user.id,
      customerName: a.quote.user.fullName,
      customerEmail: a.quote.user.email,
      quantity: a.quantity,
      requestedAt: null,
    })),
  }));
}
/**
 * Derive product lifecycle status from a loaded aggregated-RFQ detail.
 * Used by the detail page (which fetches the full RFQ).
 */
export function deriveProductStatus(
  rfq: AggregatedRfqDetail | null,
): ProductStatus {
  if (!rfq) return 'PENDING';

  if (rfq.status === 'COMPLETED') {
    return 'DELIVERED';
  }

  const hasAnyResponse = rfq.lineItems.some((l) => l.responses.length > 0);
  if (hasAnyResponse) return 'RESPONDED';

  return 'RFQ_SENT';
}

/**
 * Derive ProductStatus from the lightweight summary shape returned by
 * GET /aggregated-rfq/all. Used by the queue table.
 */
export function deriveStatusFromSummary(
  rfq: AggregatedRfqSummary,
): ProductStatus {
  if (rfq.status === 'COMPLETED') return 'DELIVERED';
  if (rfq.responseCount > 0 || rfq.status === 'PARTIAL') return 'RESPONDED';
  return 'RFQ_SENT';
}

// ── Product queue rows ─────────────────────────────────────────────────────

/**
 * Unified shape for the product queue table. Both pending products and
 * in-flight RFQs are projected into this row before display.
 */
export interface ProductQueueRow {
  /** Stable React key — group:<groupKey> for pending, rfq:<id> for RFQs. */
  rowKey: string;
  /** What the View button navigates to. */
  href: string;
  partNumber: string | null;
  partName: string | null;
  catalogItemId: string | null;
  totalQuantity: number;
  customerCount: number;
  productCount: number;
  status: ProductStatus;
  rfqNumber: string | null;
  /** Most recent timestamp we know about — used for sorting + date filter. */
  latestActivity: string;
  
}

/** Build a ProductQueueRow from a pending AggregatableGroup. */
export function rowFromGroup(group: AggregatableGroup): ProductQueueRow {
  const earliest = group.contributors.reduce(
    (min, c) =>
      new Date(c.requestedAt) < new Date(min) ? c.requestedAt : min,
    group.contributors[0]?.requestedAt ?? new Date(0).toISOString(),
  );
  return {
    rowKey: `group:${group.groupKey}`,
    href: `/admin/quotes/products/${encodeURIComponent(group.groupKey)}`,
    partNumber: group.partNumber,
    partName: group.partName,
    catalogItemId: group.catalogItemId,
    totalQuantity: group.totalQuantity,
    productCount: 1,
    customerCount: group.contributors.length,
    status: 'PENDING',
    rfqNumber: null,
    latestActivity: earliest,
  };
}

/** Build a ProductQueueRow from an aggregated RFQ summary. */
export function rowFromRfqSummary(
  rfq: AggregatedRfqSummary,
): ProductQueueRow {
  return {
    rowKey: `rfq:${rfq.id}`,
    href: `/admin/quotes/products/rfq/${rfq.id}`,
    partNumber: rfq.partNumber,
    partName: rfq.partName,
    catalogItemId: null,
    totalQuantity: rfq.totalQuantity,
    customerCount: rfq.customerCount,
    productCount: rfq.productCount,
    status: deriveStatusFromSummary(rfq),
    rfqNumber: rfq.rfqNumber,
    latestActivity: rfq.sentAt ?? rfq.createdAt,
  };
}

/**
 * Merge pending groups + summary RFQs into a single sorted list.
 * If a product appears in both (same part number), the RFQ row wins.
 */
export function mergeProductRows(
  groups: AggregatableGroup[],
  rfqs: AggregatedRfqSummary[],
): ProductQueueRow[] {
  // Pending groups AND in-flight RFQs are distinct things — a part can have
  // new pending demand while an older RFQ for the same part is already sent.
  // Show both; do not dedup by part number.
  const groupRows = groups.map(rowFromGroup);
  const rfqRows = rfqs.map(rowFromRfqSummary);

  return [...groupRows, ...rfqRows].sort(
    (a, b) =>
      new Date(b.latestActivity).getTime() -
      new Date(a.latestActivity).getTime(),
  );
}