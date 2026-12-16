/**
 * Supplier API client
 *
 * Handles supplier-related API requests.
 */

import axios from 'axios';
import mainApi from './mainApi';
import { unwrap } from './response';
import { toApiError } from './errors';
import type { ApiResponse } from '../../features/admin/types/admin.types';

// ── Raw backend shape ────────────────────────────────────────────────────────

interface RawSupplier {
    id: string;
    businessName?: string | null;
    name?: string | null;
    email?: string | null;
    phone?: string | null;
    rating?: string | number | null;
    avgResponseTime?: string | number | null;
    totalOrders?: number | null;
    isActive?: boolean | null;
    isApproved?: boolean | null;
    kycStatus?: string | null;
    categories?: string[] | null;
    createdAt?: string | null;
}

// ── Clean shape the UI consumes ──────────────────────────────────────────────

export interface Supplier {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    rating?: number;
    avgResponseTime?: string;
    totalOrders?: number;
    isActive: boolean;
    categories: string[];
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function toNumber(value: string | number | null | undefined): number | undefined {
    if (value == null) return undefined;
    const num = typeof value === 'number' ? value : Number(value);
    return isNaN(num) ? undefined : num;
}

function normalizeSupplier(raw: RawSupplier): Supplier {
    return {
        id: raw.id,
        name: raw.businessName ?? raw.name ?? 'Unnamed Supplier',
        email: raw.email ?? undefined,
        phone: raw.phone ?? undefined,
        rating: toNumber(raw.rating),
        avgResponseTime: raw.avgResponseTime != null ? String(raw.avgResponseTime) : undefined,
        totalOrders: toNumber(raw.totalOrders),
        isActive: raw.isActive ?? raw.isApproved ?? false,
        categories: raw.categories ?? [],
    };
}

// ── API ──────────────────────────────────────────────────────────────────────

export const supplierApi = {
    /**
     * Fetch all active (approved) suppliers eligible for RFQ distribution.
     */
    async getActiveSuppliers(signal?: AbortSignal): Promise<Supplier[]> {
        try {
            const response = await mainApi.get<ApiResponse<RawSupplier[]>>(
                '/supplier/active',
                { signal },
            );
            return unwrap(response).map(normalizeSupplier);
        } catch (err) {
            if (axios.isAxiosError(err) && err.code === 'ERR_CANCELED') {
                throw err;
            }
            throw toApiError(err, 'Failed to fetch active suppliers');
        }
    },


    async bulkUpload(
        type: BulkUploadType,
        file: File,
        signal?: AbortSignal,
    ): Promise<BulkUploadResult> {
        try {
            const formData = new FormData();
            formData.append('file', file);

            const response = await mainApi.post<ApiResponse<RawBulkUploadResult>>(
                `/supplier/upload/${type}`,
                formData,
                {
                    headers: { 'Content-Type': 'multipart/form-data' },
                    signal,
                },
            );
            return normalizeBulkUploadResult(unwrap(response));
        } catch (err) {
            if (axios.isAxiosError(err) && err.code === 'ERR_CANCELED') {
                throw err;
            }
            throw toApiError(err, 'Failed to upload file');
        }
    },
};


// ── Raw backend shape ────────────────────────────────────────────────────────

interface RawBulkUploadResult {
    total?: number | null;
    processed?: number | null;
    failed?: number | null;
    errors?: Array<{ row?: number; message?: string }> | null;
}

// ── Clean shape the UI consumes ──────────────────────────────────────────────

export interface BulkUploadResult {
    total: number;
    processed: number;
    failed: number;
    errors: Array<{ row?: number; message?: string }>;
}

export type BulkUploadType = 'inventory' | 'catalog';

// ── Helpers ──────────────────────────────────────────────────────────────────

function normalizeBulkUploadResult(raw: RawBulkUploadResult): BulkUploadResult {
    return {
        total: raw.total ?? 0,
        processed: raw.processed ?? 0,
        failed: raw.failed ?? 0,
        errors: raw.errors ?? [],
    };
}