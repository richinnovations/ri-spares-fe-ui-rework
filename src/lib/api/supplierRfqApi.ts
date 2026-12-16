/**
 * Supplier RFQ API client
 *
 * Endpoints used by the supplier portal to view and respond to RFQs.
 */

import axios from 'axios';
import mainApi from './mainApi';
import { unwrap } from './response';
import { toApiError } from './errors';
import type {
    ApiResponse,
    SupplierRfqListItem,
    SupplierRfqDetail,
    RfqResponseBody,
} from '@/features/supplier/types/supplier.types';

// ── Raw backend shapes ───────────────────────────────────────────────────────

interface RawRfqResponse {
    id: string;
    isAvailable: boolean;
    unitPrice: string | number | null;
    leadTimeDays: number | null;
    notes: string | null;
    respondedAt: string | null;
}

interface RawRfqLineItem {
    id: string;
    rfqId?: string;
    partNumber?: string | null;
    partName?: string | null;
    quantity: number;
    notes?: string | null;
    responses?: RawRfqResponse[];
}

interface RawSupplierRfq {
    id: string;
    rfqNumber: string;
    status: string;
    supplierStatus?: 'PENDING' | 'PARTIAL' | 'RESPONDED';
    notes?: string | null;
    deadline?: string | null;
    createdAt: string;
    sentAt?: string | null;
    respondedAt?: string | null;
    lineItems?: RawRfqLineItem[];
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Map the backend's RFQ status (DRAFT/SENT/PARTIAL/COMPLETED/CANCELLED) +
 * the per-supplier response state into the simpler status the supplier UI shows.
 *
 * The frontend cares about: has THIS supplier responded yet?
 * The backend `supplierStatus` field already answers that — prefer it.
 * Fall back to deriving from `responses` if the backend didn't include it.
 */
function deriveSupplierStatus(raw: RawSupplierRfq): SupplierRfqListItem['status'] {
    if (raw.supplierStatus === 'RESPONDED') return 'RESPONDED';
    if (raw.supplierStatus === 'PARTIAL') return 'PENDING';
    if (raw.supplierStatus === 'PENDING') return 'PENDING';

    // Cancelled trumps everything
    if (raw.status === 'CANCELLED') return 'CANCELLED';

    // Past deadline → expired
    if (raw.deadline && new Date(raw.deadline).getTime() < Date.now()) {
        return 'EXPIRED';
    }

    // Fall back to inspecting line responses if supplierStatus is missing
    const lines = raw.lineItems ?? [];
    if (lines.length > 0) {
        const allResponded = lines.every(li => (li.responses?.length ?? 0) > 0);
        if (allResponded) return 'RESPONDED';
    }

    return 'PENDING';
}

function normalizeListItem(raw: RawSupplierRfq): SupplierRfqListItem {
    const responseTimestamps = (raw.lineItems ?? [])
        .flatMap(li => li.responses ?? [])
        .map(r => r.respondedAt)
        .filter((t): t is string => !!t);

    const respondedAt = raw.respondedAt
        ?? (responseTimestamps.length > 0 ? responseTimestamps[0] : null);

    return {
        id: raw.id,
        rfqNumber: raw.rfqNumber,
        status: deriveSupplierStatus(raw),
        itemCount: raw.lineItems?.length ?? 0,
        notes: raw.notes ?? null,
        deadline: raw.deadline ?? null,
        createdAt: raw.createdAt,
        respondedAt,
        lineItems: (raw.lineItems ?? []).map(li => ({
            id: li.id,
            rfqId: raw.id,
            partNumber: li.partNumber ?? null,
            partName: li.partName ?? null,
            quantity: li.quantity,
            notes: li.notes ?? null,
        })),
    };
}

function normalizeDetail(raw: RawSupplierRfq): SupplierRfqDetail {
    return {
        id: raw.id,
        rfqNumber: raw.rfqNumber,
        status: deriveSupplierStatus(raw),
        notes: raw.notes ?? null,
        deadline: raw.deadline ?? null,
        createdAt: raw.createdAt,
        respondedAt: raw.respondedAt ?? null,
        lineItems: (raw.lineItems ?? []).map(li => ({
            id: li.id,
            rfqId: li.rfqId ?? raw.id,
            partNumber: li.partNumber ?? null,
            partName: li.partName ?? null,
            quantity: li.quantity,
            notes: li.notes ?? null,
        })),
    };
}

// ── API ──────────────────────────────────────────────────────────────────────

export const supplierRfqApi = {
    /**
     * List RFQs assigned to the logged-in supplier.
     * Maps to GET /rfq/my-rfqs.
     */
    async listRfqs(signal?: AbortSignal): Promise<SupplierRfqListItem[]> {
        try {
            const response = await mainApi.get<ApiResponse<RawSupplierRfq[]>>('/rfq/my-rfqs', { signal });
            return unwrap(response).map(normalizeListItem);
        } catch (err) {
            throw toApiError(err, 'Failed to fetch RFQs');
        }
    },

    /**
     * Get a single RFQ scoped to the logged-in supplier.
     * Maps to GET /rfq/my-rfqs/:rfqId.
     */
    async getRfq(rfqId: string): Promise<SupplierRfqDetail> {
        try {
            const response = await mainApi.get<ApiResponse<RawSupplierRfq>>(
                `/rfq/my-rfqs/${rfqId}`,
            );
            return normalizeDetail(unwrap(response));
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 404) {
                throw new Error('RFQ not found');
            }
            throw toApiError(err, 'Failed to fetch RFQ details');
        }
    },

    /**
     * Submit (or update) the supplier's response to an RFQ.
     * Maps to POST /rfq/respond. The full body is in the request payload —
     * the rfqId is part of the body, not the path.
     */
    async respondToRfq(body: RfqResponseBody): Promise<void> {
        try {
            await mainApi.post<ApiResponse<unknown>>('/rfq/respond', body);
        } catch (err) {
            if (axios.isAxiosError(err) && err.response?.status === 409) {
                throw new Error('You have already responded to this RFQ');
            }
            throw toApiError(err, 'Failed to submit response');
        }
    },
};