/**
 * Supplier Portal Type Definitions
 *
 * All types used by the supplier-facing pages (dashboard, orders, RFQs, etc.).
 * Kept separate from admin types to avoid cross-feature coupling.
 */

// ─── API Response Wrapper ───────────────────────────────────────────────────
// Re-declared here so supplier code doesn't depend on admin.types.ts.
// If you later extract this to a shared types file, replace both.

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T | null;
}

// ─── RFQ Types ──────────────────────────────────────────────────────────────

export type RfqStatus =
    | 'PENDING'
    | 'RESPONDED'
    | 'EXPIRED'
    | 'CANCELLED';

export interface SupplierRfqLineItem {
    id: string;
    rfqId: string;
    partNumber: string | null;
    partName: string | null;
    quantity: number;
    notes: string | null;
}

export interface SupplierRfqListItem {
    id: string;
    rfqNumber: string;
    status: RfqStatus;
    itemCount: number;
    notes: string | null;
    deadline: string | null;
    createdAt: string;
    respondedAt: string | null;
    lineItems: SupplierRfqLineItem[];
}

export interface SupplierRfqDetail {
    id: string;
    rfqNumber: string;
    status: RfqStatus;
    notes: string | null;
    deadline: string | null;
    createdAt: string;
    respondedAt: string | null;
    lineItems: SupplierRfqLineItem[];
}

// ─── RFQ Response (what the supplier submits) ───────────────────────────────

export interface RfqResponseLine {
    rfqLineItemId: string;
    isAvailable: boolean;
    unitPrice: string | null;
    availableQuantity?: number | null;
    leadTimeDays: number | null;
    notes: string | null;
}

export interface RfqResponseBody {
    rfqId: string;
    lines: RfqResponseLine[];
}