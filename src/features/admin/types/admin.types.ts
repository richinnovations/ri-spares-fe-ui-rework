/**
 * Admin Portal Type Definitions
 * 
 * All types mirror the API documentation exactly.
 * No `any` types, no `as` assertions, strict TypeScript.
 */

// ─── Core Enums ─────────────────────────────────────────────────────────────

export type KycStatus =
  | 'NOT_SUBMITTED'
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'RESUBMIT_REQUIRED';

export type KycDocumentType =
  | 'BUSINESS_REGISTRATION'
  | 'TAX_CERTIFICATE'
  | 'OWNER_ID'
  | 'ADDRESS_PROOF'
  | 'TRADE_LICENSE'
  | 'BANK_STATEMENT';

export type BusinessType =
  | 'SOLE_TRADER'
  | 'PARTNERSHIP'
  | 'PRIVATE_LIMITED'
  | 'PUBLIC_LIMITED';

export type AdminStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING_PASSWORD';

export type AdminRole = 'ADMIN' | 'SUPER_ADMIN';

export type SupplierStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';

export type Condition = 'NEW' | 'OPEN_BOX' | 'REFURBISHED' | 'USED';

export type OrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export type QuoteStatus =
  | 'GENERATED'
  | 'PENDING_RFQ'
  | 'RFQ_SENT'
  | 'SUPPLIER_RESPONDED'
  | 'ADMIN_REVIEWING'
  | 'FINALIZED'
  | 'DELIVERED'
  | 'AWAITING_CUSTOMER'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'EXPIRED'
  | 'FAILED'
  | 'PDF_GENERATED'
  | 'EMAIL_SENT'
  | 'PARTIAL_QUOTED';

export type QuoteScenario = 'IN_STOCK' | 'OUT_OF_STOCK' | 'PARTIAL';

// ─── KYC Types ──────────────────────────────────────────────────────────────

export interface KycDocument {
  id: string;
  documentType: KycDocumentType;
  publicId?: string;
  fileName: string;
  fileUrl?: string;
  viewUrl?: string;
  fileSize?: number;
  mimeType?: string;
  isVerified?: boolean;
  expiresAt?: string;
  flaggedReason?: string;
  createdAt: string;
}

export interface KycRecordSupplier {
  businessName: string;
  supplierCode: string;
  email: string;
  phone?: string;
  status: string;
  commissionRate?: string | number;
  createdAt?: string;
}

export interface KycRecord {
  id: string;
  supplierId: string;
  status: KycStatus;
  submittedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  expiresAt?: string;
  rejectionReason?: string;
  documents: KycDocument[];
  supplier: KycRecordSupplier;
  createdAt: string;
  updatedAt: string;
}

export interface KycListItem {
  id: string;
  kycId: string;
  supplierId: string;
  businessName: string;
  supplierCode: string;
  email: string;
  status: KycStatus;
  submittedAt?: string;
  documentCount: number;
}

export interface PaginatedKyc {
  items: KycListItem[];
  total: number;
  page: number;
  limit: number;
}

export interface KycApproveBody {
  note?: string;
  expiresAt?: string;
}

export interface KycRejectBody {
  reason: string;
  allowResubmit?: boolean;
}

export interface FlaggedDocument {
  documentId: string;
  reason: string;
}

export interface KycResubmitRequestBody {
  flaggedDocuments: FlaggedDocument[];
  note?: string;
}
// ─── Catalog Types ──────────────────────────────────────────────────────────

export interface CatalogItem {
  id: string;
  supplierId: string;
  partNumber: string;
  partName: string;
  supplierSku: string;
  listPrice: string;
  currency: string;
  isActive: boolean;
  supplier?: {
    id: string;
    businessName: string;
    supplierCode: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedCatalog {
  items: CatalogItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

export interface CreateCatalogItemBody {
  partNumber: string;
  partName?: string;
  supplierSku?: string;
  listPrice: number;
  currency?: string;
  isActive?: boolean;
}

export interface UpdateCatalogItemBody {
  partNumber?: string;
  partName?: string;
  supplierSku?: string;
  listPrice?: number;
  currency?: string;
  isActive?: boolean;
}

export interface CatalogUploadResult {
  message: string;
  total: number;
  processed: number;
  failed: number;
  errors: string[];
}

// ─── Inventory Types ────────────────────────────────────────────────────────

export interface InventoryItem {
  id: string;
  catalogItemId: string;
  quantityOnHand: number;
  quantityReserved: number;
  quantityAvailable: number;
  warehouseLocation?: string;
  condition: Condition;
  overridePrice?: string;
  version: number;
  updatedAt: string;
  catalogItem: CatalogItem;
}

export interface PaginatedInventory {
  items: InventoryItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

export interface CreateInventoryBody {
  catalogItemId: string;
  quantityOnHand?: number;
  quantityReserved?: number;
  warehouseLocation?: string;
  condition?: Condition;
  overridePrice?: number;
}

export interface UpdateInventoryBody {
  quantityOnHand?: number;
  quantityReserved?: number;
  warehouseLocation?: string;
  condition?: Condition;
  overridePrice?: number;
}

export interface InventoryUploadResult {
  message: string;
  total: number;
  processed: number;
  failed: number;
  errors: string[];
}

// ─── Analytics Types ────────────────────────────────────────────────────────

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
  ordersByStatus: Record<OrderStatus, number>;
}

export interface RevenueRow {
  supplierId: string;
  businessName: string | null;
  month: string;
  orderCount: number;
  grossRevenue: number;
  commission: number;
  netPayout: number;
}

export interface OrderFunnelItem {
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

export interface SupplierScorecard {
  supplierId: string;
  businessName: string | null;
  status: string;
  rating: number;
  commissionRate: number;
  totalOrders: number;
  grossRevenue: number;
  avgOrderValue: number;
  effectiveCommissionPct: number;
}

export interface InventoryHealth {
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

// ─── Quote Types ────────────────────────────────────────────────────────────
export interface QuoteLineItemCatalog {
  id: string;
  partNumber: string;
  partName: string | null;
  supplierSku: string | null;
  listPrice: string;
  currency: string;
}

export interface QuotedPart {
  id: string;
  lineItemId: string;
  partNumber: string;
  partName: string | null;
  brand: string | null;
  description: string | null;
  category: string | null;
  imageUrl: string | null;
  requestedQty: number;
  availableQty: number;
  unitPrice: string | null;
  currency: string;
}



export interface QuoteLineItem {
  id: string;
  quoteId: string;
  catalogItemId?: string | null;
  partNumber: string;
  partName?: string;
  brand?: string;
  quantity: number;
  quotedPrice: string;
  listPrice?: string;
  supplierSku?: string;
  supplierId?: string;
  supplierName?: string;
  inStock: boolean;
  availableQty: number;

}

export interface SupplierResponse {
  id: string;
  quoteId: string;
  supplierId: string;
  supplierName: string;
  lineItems: QuoteLineItem[];
  totalPrice: string;
  currency: string;
  notes?: string;
  respondedAt: string;
}

export interface QuoteRecord {
  id: string;
  quoteNumber: string;
  userId: string;
  customerName?: string;
  customerEmail: string;
  customerPhone?: string;
  status: QuoteStatus;
  scenario: QuoteScenario;
  subtotal: string;
  totalTax?: string;
  totalShipping?: string;
  grandTotal: string;
  currency: string;
  expiresAt?: string;
  pdfUrl?: string;
  finalPdfUrl?: string;
  adminNotes?: string;
  notes?: string;
  deliveredAt?: string;
  version: number;
  parentQuoteId?: string;
  notificationChannel?: 'EMAIL' | 'WHATSAPP';
  supplierBusinessName?: string;
  lineItems: QuoteLineItem[];
  supplierResponses?: SupplierResponse[];
  revisions?: QuoteRevisionSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface QuoteRevisionSummary {
  id: string;
  quoteNumber: string;
  version: number;
  status: QuoteStatus;
  createdAt: string;
}

export interface QuoteListItem {
  id: string;
  quoteNumber: string;
  customerName?: string;
  customerEmail: string;
  status: QuoteStatus;
  scenario: QuoteScenario;
  itemCount: number;
  outOfStockCount: number;
  grandTotal: string;
  currency: string;
  createdAt: string;
  expiresAt?: string;
}

export interface PaginatedQuotes {
  items: QuoteListItem[];
  total: number;
  page: number;
  limit: number;
}

export interface RfqDistributionBody {
  lineItemIds: string[];
  supplierIds: string[];
  message?: string;
}

// export interface FinalizePricingLineItem {
//   lineItemId: string;
//   finalPrice: number;
//   supplierId?: string;
// }

// export interface FinalizePricingBody {
//   lineItems: FinalizePricingLineItem[];
//   notes?: string;
// }

export interface QuoteAnalytics {
  totalQuotes: number;
  pendingRfqs: number;
  conversionRate: number;
  avgSourcingTime: number;
  scenarioBreakdown: {
    scenario: QuoteScenario;
    count: number;
    percentage: number;
  }[];
  statusBreakdown: {
    status: QuoteStatus;
    count: number;
  }[];
}


export interface RfqResponseForLine {
  id: string;
  supplierId: string;
  supplierName: string | null;
  supplierRating: number | null;
  unitPrice: string | null;
  leadTimeDays: number | null;
  isAvailable: boolean;
  notes: string | null;
  respondedAt: string;
}

export interface RfqLineForComparison {
  rfqLineItemId: string;
  partNumber: string | null;
  partName: string | null;
  quantity: number;
  catalogItemId: string | null;
  responses: RfqResponseForLine[];
}

export interface RfqComparison {
  rfqId: string;
  rfqNumber: string;
  status: string;
  lineItems: RfqLineForComparison[];
}

// Updated finalize body — what the admin submits per line
export interface FinalizeLineSelection {
  rfqLineItemId: string;
  selectedSupplierId: string;
  selectedSupplierPrice: string;
  adminFinalPrice: string;
}

export interface FinalizePricingBody {
  rfqId: string;
  lines: FinalizeLineSelection[];
  adminNotes?: string;
}

// ─── Admin User Types ───────────────────────────────────────────────────────

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  status: AdminStatus;
  role: AdminRole;
  createdAt: string;
}

export interface CreateAdminBody {
  email: string;
  fullName: string;
  phone?: string;
}

export interface UpdateAdminStatusBody {
  status: AdminStatus;
}

export interface AuditLog {
  id: string;
  adminId: string;
  action: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
}

// ─── Supplier Management Types ──────────────────────────────────────────────

export interface SupplierProfile {
  id: string;
  email: string;
  businessName: string;
  phone?: string;
  status: SupplierStatus;
  commissionRate: number;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierAddress {
  id: string;
  supplierId: string;
  warehouseName?: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  phone?: string;
  isPrimary: boolean;
  createdAt: string;
}

// ─── API Response Wrapper ───────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
}

export interface ApiError {
  success: false;
  statusCode: number;
  message: string;
  error?: string;
  timestamp: string;
  path: string;
}

// ─── RFQ Creation ───────────────────────────────────────────────────────────

export interface CreateRfqLineItem {
  quoteId: string;
  catalogItemId: string | null;
  partNumber: string | null;
  partName: string | null;
  quantity: number;
  notes: string | null;
}

export interface CreateRfqBody {
  supplierIds: string[];
  lineItems: CreateRfqLineItem[];
  notes?: string;
  deadline?: string; // ISO date string
}

export interface RfqRecord {
  id: string;
  rfqNumber?: string;
  status?: string;
  createdAt?: string;
}

// ─── Aggregated RFQ types ────────────────────────────────────────────────────
export interface AggregatableContributor {
  quoteLineItemId: string;
  quoteId: string;
  quoteNumber: string;
  customerId: string;
  customerName: string | null;
  customerEmail: string;
  quantity: number;
  requestedAt: string;
}

export interface AggregatableGroup {
  groupKey: string;
  catalogItemId: string | null;
  partNumber: string | null;
  partName: string | null;
  totalQuantity: number;
  contributors: AggregatableContributor[];
}

export interface CreateAggregatedRfqLine {
  catalogItemId?: string | null;
  partNumber?: string | null;
  partName?: string | null;
  notes?: string;
  allocations: Array<{
    quoteLineItemId: string;
    quantity: number;
  }>;
}

export interface CreateAggregatedRfqBody {
  lineItems: CreateAggregatedRfqLine[];
  supplierIds: string[];
  notes?: string;
  deadline?: string;
}

export interface AggregatedRfqRecord {
  id: string;
  rfqNumber: string;
  status: string;
  notes: string | null;
  deadline: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
  lineItems: Array<{
    id: string;
    partNumber: string | null;
    partName: string | null;
    totalQuantity: number;
    allocations: Array<{
      id: string;
      quoteLineItemId: string;
      quoteId: string;
      quantity: number;
    }>;
  }>;
  suppliers: Array<{
    id: string;
    supplierId: string;
    supplier: {
      id: string;
      businessName: string | null;
      email: string;
    };
  }>;
}

export interface AggregatedAllocationDetail {
  id: string;
  quoteId: string;
  quoteLineItemId: string;
  quantity: number;
  adminFinalPrice: string | null;
  quote: {
    id: string;
    quoteNumber: string;
    user: {
      id: string;
      fullName: string | null;
      email: string;
    };
  };
  quoteLineItem: {
    id: string;
    quantity: number;
    quotedPrice: string;
  };
}

export interface AggregatedSupplierResponse {
  id: string;
  supplierId: string;
  unitPrice: string | null;
  leadTimeDays: number | null;
  isAvailable: boolean;
  notes: string | null;
  respondedAt: string;
  supplier: {
    id: string;
    businessName: string | null;
    rating: string | number | null;
  };
}

export interface FinalRfqHistoryAward {
  id: string;
  supplierId: string;
  supplierName: string | null;
  unitPrice: string;
  allocatedQty: number;
  leadTimeDays: number | null;
}

export interface FinalRfqHistoryEntry {
  id: string;
  finalizedAt: string;
  finalizedByAdminName: string | null;
  adminFinalPrice: string;
  averagePrice: string | null;
  adminNotes: string | null;
  awards: FinalRfqHistoryAward[];
}

export interface AggregatedRfqLineAward {
  id: string;
  supplierId: string;
  allocatedQty: number;
  unitPrice: string;        
  leadTimeDays: number | null;
  supplier: {
    id: string;
    businessName: string | null;
  };
}

export interface AggregatedRfqLineDetail {
  id: string;
  partNumber: string | null;
  partName: string | null;
  totalQuantity: number;
  notes: string | null;
  selectedSupplierId: string | null;
  selectedSupplierPrice: string | null;
  adminFinalPrice: string | null;
  finalLeadTimeDays: number | null;
  shortfallQty: number;            
  hasShortfall: boolean;           
  awards: AggregatedRfqLineAward[];
  finalizations: FinalRfqHistoryEntry[];
  allocations: AggregatedAllocationDetail[];
  responses: AggregatedSupplierResponse[];
}

export interface AggregatedRfqDetail {
  id: string;
  rfqNumber: string;
  status: string;
  notes: string | null;
  deadline: string | null;
  sentAt: string | null;
  createdAt: string;
  lineItems: AggregatedRfqLineDetail[];
  suppliers: Array<{
    id: string;
    supplierId: string;
    supplier: {
      id: string;
      businessName: string | null;
      email: string;
    };
  }>;
}

export interface FinalizeAggregatedAllocationOverride {
  allocationId: string;
  adminFinalPrice: string;
}

export interface FinalizeAggregatedRfqLine {
  rfqLineItemId: string;
  supplierIds: string[];
  adminFinalPrice: string;
  allocationOverrides?: FinalizeAggregatedAllocationOverride[];
}

export interface FinalizeAggregatedRfqBody {
  aggregatedRfqId: string;
  lines: FinalizeAggregatedRfqLine[];
  adminNotes?: string;
}


export interface AggregatedRfqSummary {
  id: string;
  rfqNumber: string;
  status: string; // 'DRAFT' | 'SENT' | 'PARTIAL' | 'COMPLETED' | 'CANCELLED'
  notes: string | null;
  deadline: string | null;
  sentAt: string | null;
  createdAt: string;
  updatedAt: string;
  partNumber: string | null;
  partName: string | null;
  totalQuantity: number;
  customerCount: number;
  productCount: number;
  responseCount: number;
  supplierCount: number;
  selectedSupplierId: string | null;
  adminFinalPrice: string | null;
}
// ── Preview allocation (multi-supplier) ──────────────────────────
export interface PreviewAllocationLine {
  rfqLineItemId: string;
  supplierIds: string[];
}

export interface PreviewAllocationBody {
  aggregatedRfqId: string;
  lines: PreviewAllocationLine[];
}

export interface AllocationAward {
  supplierId: string;
  supplierName: string | null;
  responseId: string;
  allocatedQty: number;
  unitPrice: number;
  leadTimeDays: number | null;
}

export interface AllocationLineResult {
  rfqLineItemId: string;
  partNumber: string | null;
  partName: string | null;
  requestedQty: number;
  allocatedQty: number;
  shortfallQty: number;
  hasShortfall: boolean;
  effectivePrice: number;
  leadTimeDays: number;
  awards: AllocationAward[];
}

export interface PreviewAllocationResult {
  aggregatedRfqId: string;
  lines: AllocationLineResult[];
} 

/** Result of a bulk catalog or inventory upload. */
export interface CatalogUploadResult {
  message: string;
  /** Rows found in the file */
  total: number;
  /** Rows successfully imported */
  processed: number;
  /** Rows that failed validation/import */
  failed: number;
  /** Human-readable error strings (may be row-scoped) */
  errors: string[];
}
