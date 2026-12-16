// src/lib/api/quotesApi.ts
//
// Single source of truth for all admin quote API calls.
// Normalizes raw Prisma shapes from the backend into the flat QuoteRecord
// shape the UI expects (so components don't need to know about catalogItem
// nesting, user relations, etc.).

import axios from 'axios';
import mainApi from './mainApi';
import { unwrap } from './response';
import { toApiError } from './errors';
import type {
    ApiResponse,
    QuoteStatus,
    QuoteScenario,
    QuoteRecord,
    QuoteLineItem,
    SupplierResponse,
    PaginatedQuotes,
    QuoteAnalytics,
    FinalizePricingBody,
    CreateRfqBody,
    RfqRecord,
    RfqComparison,
} from '../../features/admin/types/admin.types';

// ── Raw backend shapes ───────────────────────────────────────────────────────

export interface RawQuoteUser {
    id: string;
    fullName: string | null;
    email: string;
    phone?: string | null;
}

export interface RawQuoteSupplier {
    id: string;
    businessName: string;
}

export interface RawCatalogItem {
    id: string;
    partNumber: string;
    partName: string | null;
    supplierSku: string | null;
    listPrice: string;
    currency: string;
    supplier?: RawQuoteSupplier | null;
}

export interface RawInventory {
    id: string;
    quantityAvailable?: number;
    quantityOnHand?: number;
}
export interface RawQuotedPart {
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
    createdAt: string;
}

export interface RawQuoteLineItem {
    id: string;
    quoteId: string;
    catalogItemId: string | null;
    inventoryId: string | null;
    quantity: number;
    quotedPrice: string;
    taxAmount?: string | null;
    shippingCost?: string | null;
    supplierQuotedPrice?: string | null;
    adminFinalPrice?: string | null;
    leadTimeDays?: number | null;
    supplierNotes?: string | null;
    isAvailable: boolean | null;
    catalogItem?: RawCatalogItem | null;
    inventory?: RawInventory | null;
    quotedPart?: RawQuotedPart | null;
}

export interface RawQuoteRevision {
    id: string;
    quoteNumber: string;
    version: number;
    status: QuoteStatus;
    createdAt: string;
}

export interface RawAdminQuote {
    id: string;
    quoteNumber: string;
    userId: string;
    supplierId?: string | null;
    totalAmount: string | null;
    platformCommission?: string | null;
    status: QuoteStatus;
    scenario: QuoteScenario;
    emailSentTo: string;
    pdfUrl?: string | null;
    finalPdfUrl?: string | null;
    adminNotes?: string | null;
    deliveredAt?: string | null;
    version: number;
    parentQuoteId?: string | null;
    notificationChannel?: 'EMAIL' | 'WHATSAPP';
    expiresAt?: string | null;
    createdAt: string;
    updatedAt: string;
    user: RawQuoteUser;
    supplier?: RawQuoteSupplier | null;
    lineItems: RawQuoteLineItem[];
    revisions?: RawQuoteRevision[];
}

// ── Filters for the list view ────────────────────────────────────────────────

export interface QuoteListFilters {
    status?: QuoteStatus;
    scenario?: QuoteScenario;
    search?: string;
    page?: number;
    limit?: number;
    from?: string;
    to?: string;
}

export interface UpdateQuoteBody {
    status?: QuoteStatus;
    adminNotes?: string;
}

// ── Normalizers ──────────────────────────────────────────────────────────────

function computeInStock(li: RawQuoteLineItem): { inStock: boolean; availableQty: number } {
    const invQty = li.inventory?.quantityAvailable ?? li.inventory?.quantityOnHand ?? 0;

    if (li.isAvailable === false) return { inStock: false, availableQty: 0 };
    if (li.isAvailable === true) return { inStock: true, availableQty: invQty };

    // isAvailable is null → infer from inventory
    return { inStock: invQty > 0, availableQty: invQty };
}

export function normalizeLineItem(li: RawQuoteLineItem): QuoteLineItem {
    const catalog = li.catalogItem;
    const qp = li.quotedPart;

    // Prefer denormalized quotedPart fields, fall back to catalogItem for legacy quotes
    const partNumber = qp?.partNumber ?? catalog?.partNumber ?? '-';
    const partName = qp?.partName ?? catalog?.partName ?? undefined;
    const brand = qp?.brand ?? catalog?.supplier?.businessName ?? undefined;

    // Availability: prefer quotedPart's stored availableQty, else compute from inventory
    const { inStock, availableQty } = (() => {
        if (qp) {
            return {
                inStock: qp.availableQty > 0,
                availableQty: qp.availableQty,
            };
        }
        return computeInStock(li);
    })();

    return {
        id: li.id,
        quoteId: li.quoteId,
        catalogItemId: li.catalogItemId,
        partNumber,
        partName,
        brand,
        quantity: li.quantity,
        quotedPrice: li.adminFinalPrice ?? li.supplierQuotedPrice ?? li.quotedPrice,
        listPrice: catalog?.listPrice,
        supplierSku: catalog?.supplierSku ?? undefined,
        supplierId: catalog?.supplier?.id,
        supplierName: catalog?.supplier?.businessName,
        inStock,
        availableQty,
    };
}

export function normalizeQuote(raw: RawAdminQuote): QuoteRecord {
    const lineItems = raw.lineItems.map(normalizeLineItem);

    // Derive subtotal from line items; fall back to totalAmount if empty.
    const subtotalNum = lineItems.reduce((sum, li) => {
        const price = li.quotedPrice ? parseFloat(li.quotedPrice) : 0;
        return sum + (isNaN(price) ? 0 : price * li.quantity);
    }, 0);

    const subtotalStr = subtotalNum > 0
        ? subtotalNum.toFixed(2)
        : (raw.totalAmount ?? '0');

    return {
        id: raw.id,
        quoteNumber: raw.quoteNumber,
        userId: raw.userId,
        customerName: raw.user?.fullName ?? undefined,
        customerEmail: raw.user?.email ?? raw.emailSentTo,
        customerPhone: raw.user?.phone ?? undefined,
        status: raw.status,
        scenario: raw.scenario,
        subtotal: subtotalStr,
        grandTotal: raw.totalAmount ?? subtotalStr,
        currency: 'USD',
        expiresAt: raw.expiresAt ?? undefined,
        pdfUrl: raw.pdfUrl ?? undefined,
        finalPdfUrl: raw.finalPdfUrl ?? undefined,
        adminNotes: raw.adminNotes ?? undefined,
        notes: raw.adminNotes ?? undefined,
        deliveredAt: raw.deliveredAt ?? undefined,
        version: raw.version,
        parentQuoteId: raw.parentQuoteId ?? undefined,
        notificationChannel: raw.notificationChannel,
        supplierBusinessName: raw.supplier?.businessName,
        lineItems,
        revisions: raw.revisions ?? [],
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
    };
}

// ── API ──────────────────────────────────────────────────────────────────────

export const quotesApi = {
    /**
     * List all quotes filtered by status (server-side).
     * Other filters (search/scenario/date/pagination) are applied client-side.
     */
    async listQuotes(filters: QuoteListFilters = {}): Promise<RawAdminQuote[]> {
        try {
            const response = await mainApi.get<ApiResponse<RawAdminQuote[]>>(
                '/admin/quotes',
                { params: filters.status ? { status: filters.status } : {} },
            );
            return unwrap(response);
        } catch (err) {
            throw toApiError(err, 'Failed to fetch quotes');
        }
    },

    /**
     * Get a single quote with full normalized detail.
     * This is what the QuoteDetail component consumes.
     */
    async getQuote(quoteId: string): Promise<QuoteRecord> {
        try {
            const response = await mainApi.get<ApiResponse<RawAdminQuote>>(
                `/admin/quotes/${quoteId}`,
            );
            return normalizeQuote(unwrap(response));
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                throw new Error('Quote not found');
            }
            throw toApiError(err, 'Failed to fetch quote details');
        }
    },

    /**
     * Update quote status and/or admin notes.
     * Maps to the backend PATCH /admin/quotes/:id endpoint.
     */
    async updateQuote(quoteId: string, body: UpdateQuoteBody): Promise<QuoteRecord> {
        try {
            const response = await mainApi.patch<ApiResponse<RawAdminQuote>>(
                `/admin/quotes/${quoteId}`,
                body,
            );
            return normalizeQuote(unwrap(response));
        } catch (err) {
            throw toApiError(err, 'Failed to update quote');
        }
    },

    /**
     * Update quote status only. Alias for updateQuote with status param.
     */
    updateStatus(quoteId: string, status: QuoteStatus): Promise<QuoteRecord> {
        return this.updateQuote(quoteId, { status });
    },

    // ── Endpoints below are NOT YET IMPLEMENTED on the backend.            ──
    // ── The controller only exposes: GET /pending, GET /, GET /:id,        ──
    // ── PATCH /:id, PATCH /:id/revise, GET /:id/versions, GET /rfq/:id/... ──
    // ── Calling these will return 404 until you add the endpoints.         ──

    // async distributeRfq(
    //     quoteId: string,
    //     body: RfqDistributionBody,
    // ): Promise<QuoteRecord> {
    //     try {
    //         const response = await mainApi.post<ApiResponse<RawAdminQuote>>(
    //             `/admin/quotes/${quoteId}/distribute-rfq`,
    //             body,
    //         );
    //         return normalizeQuote(unwrap(response));
    //     } catch (err) {
    //         if (axios.isAxiosError(err) && err.response?.status === 409) {
    //             throw new Error('RFQ already distributed for this quote');
    //         }
    //         throw extractErrorMessage(err, 'Failed to distribute RFQ');
    //     }
    // },

    async getSupplierResponses(quoteId: string): Promise<SupplierResponse[]> {
        try {
            const response = await mainApi.get<ApiResponse<SupplierResponse[]>>(
                `/admin/quotes/${quoteId}/supplier-responses`,
            );
            return unwrap(response);
        } catch (err) {
            // 404 here just means the endpoint isn't live yet; treat as "none".
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                return [];
            }
            throw toApiError(err, 'Failed to fetch supplier responses');
        }
    },

    async finalizePricing(
        quoteId: string,
        body: FinalizePricingBody,
    ): Promise<QuoteRecord> {
        try {
            const response = await mainApi.patch<ApiResponse<RawAdminQuote>>(
                `/admin/quotes/${quoteId}/finalize`,
                body,
            );
            return normalizeQuote(unwrap(response));
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                throw new Error('Quote pricing already finalized');
            }
            throw toApiError(err, 'Failed to finalize pricing');
        }
    },

    async sendToCustomer(quoteId: string): Promise<QuoteRecord> {
        try {
            const response = await mainApi.post<ApiResponse<RawAdminQuote>>(
                `/admin/quotes/${quoteId}/send-to-customer`,
            );
            return normalizeQuote(unwrap(response));
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                throw new Error('Quote already sent to customer');
            }
            throw toApiError(err, 'Failed to send quote to customer');
        }
    },

    async getQuoteAnalytics(): Promise<QuoteAnalytics> {
        try {
            const response = await mainApi.get<ApiResponse<QuoteAnalytics>>(
                '/admin/quotes/analytics',
            );
            return unwrap(response);
        } catch (err) {
            throw toApiError(err, 'Failed to fetch quote analytics');
        }
    },

    // ── Revision + version history endpoints (these DO exist) ───────────────

    async reviseQuote(quoteId: string, adminNotes?: string): Promise<QuoteRecord> {
        try {
            const response = await mainApi.patch<ApiResponse<RawAdminQuote>>(
                `/admin/quotes/${quoteId}/revise`,
                { adminNotes },
            );
            return normalizeQuote(unwrap(response));
        } catch (err) {
            throw toApiError(err, 'Failed to revise quote');
        }
    },

    async getVersionHistory(quoteId: string): Promise<QuoteRecord[]> {
        try {
            const response = await mainApi.get<ApiResponse<RawAdminQuote[]>>(
                `/admin/quotes/${quoteId}/versions`,
            );
            return unwrap(response).map(normalizeQuote);
        } catch (err) {
            throw toApiError(err, 'Failed to fetch version history');
        }
    },
};
// ── RFQ raw shapes for comparison ────────────────────────────────────────────

interface RawRfqResponseRow {
    id: string;
    supplierId: string;
    unitPrice: string | number | null;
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

interface RawRfqLineItemWithResponses {
    id: string;
    partNumber: string | null;
    partName: string | null;
    quantity: number;
    catalogItemId: string | null;
    responses: RawRfqResponseRow[];
}

interface RawRfqWithResponses {
    id: string;
    rfqNumber: string;
    status: string;
    lineItems: RawRfqLineItemWithResponses[];
}

// ── Normalizer ───────────────────────────────────────────────────────────────

function normalizeComparison(raw: RawRfqWithResponses): RfqComparison {
    return {
        rfqId: raw.id,
        rfqNumber: raw.rfqNumber,
        status: raw.status,
        lineItems: raw.lineItems.map(li => ({
            rfqLineItemId: li.id,
            partNumber: li.partNumber,
            partName: li.partName,
            quantity: li.quantity,
            catalogItemId: li.catalogItemId,
            responses: li.responses
                .filter(r => r.isAvailable)
                .map(r => ({
                    id: r.id,
                    supplierId: r.supplierId,
                    supplierName: r.supplier?.businessName ?? null,
                    supplierRating: r.supplier?.rating != null ? Number(r.supplier.rating) : null,
                    unitPrice: r.unitPrice != null ? String(r.unitPrice) : null,
                    leadTimeDays: r.leadTimeDays,
                    isAvailable: r.isAvailable,
                    notes: r.notes,
                    respondedAt: r.respondedAt,
                })),
        })),
    };
}

// ── RFQ API ──────────────────────────────────────────────────────────────────

export const rfqApi = {
    /**
     * Create a new RFQ and distribute it to selected suppliers.
     * Maps to POST /rfq/create.
     */
    async createRfq(body: CreateRfqBody): Promise<RfqRecord> {
        try {
            const response = await mainApi.post<ApiResponse<RfqRecord>>(
                '/rfq/create',
                body,
            );
            return unwrap(response);
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                throw new Error('RFQ already created for these line items');
            }
            throw toApiError(err, 'Failed to create RFQ');
        }
    },

    /**
     * Get the most recent RFQ for a quote with all supplier responses,
     * organized for side-by-side comparison.
     * Maps to GET /rfq/by-quote/:quoteId/responses.
     */
    async getComparisonForQuote(quoteId: string): Promise<RfqComparison> {
        try {
            const response = await mainApi.get<ApiResponse<RawRfqWithResponses>>(
                `/rfq/by-quote/${quoteId}/responses`,
            );
            return normalizeComparison(unwrap(response));
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                throw new Error('No supplier responses yet for this quote');
            }
            throw toApiError(err, 'Failed to fetch supplier responses');
        }
    },

    /**
     * Finalize pricing for a quote — admin picks a supplier per line and
     * sets the final price the customer will see. Triggers final PDF generation.
     * Maps to POST /rfq/finalize-by-quote/:quoteId.
     */
    async finalizeRfq(body: FinalizePricingBody & { rfqId: string }): Promise<void> {
        try {
            await mainApi.post<ApiResponse<unknown>>('/rfq/finalize', body);
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                throw new Error('Quote pricing already finalized');
            }
            throw toApiError(err, 'Failed to finalize pricing');
        }
    },
};
