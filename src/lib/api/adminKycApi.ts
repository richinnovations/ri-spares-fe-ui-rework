/**
 * Admin KYC API client
 */

import axios from 'axios';
import mainApi from './mainApi';
import { unwrap } from './response';
import { toApiError } from './errors';
import type { ApiResponse } from '../../features/admin/types/admin.types';

// ── Status enums ─────────────────────────────────────────────────────────────

export type AdminKycStatus =
    | 'PENDING_REVIEW'
    | 'APPROVED'
    | 'REJECTED'
    | 'RESUBMISSION_REQUIRED';

export type AdminKycDocumentType =
    | 'BUSINESS_REGISTRATION'
    | 'TAX_CERTIFICATE'
    | 'OWNER_ID'
    | 'BANK_PROOF'
    | 'ADDRESS_PROOF';

// ── Raw backend shapes ───────────────────────────────────────────────────────

interface RawListItem {
    kycId: string;
    supplierId: string;
    businessName?: string | null;
    supplierCode?: string | null;
    email?: string | null;
    status: AdminKycStatus | string;
    submittedAt?: string | null;
    documentCount?: number | null;
    reviewedBy?: string | null;
}

interface RawListResponse {
    total: number;
    page: number;
    limit: number;
    data: RawListItem[];
}

interface RawKycDocument {
    id: string;
    kycId: string;
    documentType: AdminKycDocumentType | string;
    fileName: string;
    fileUrl?: string | null;
    viewUrl?: string | null;
    fileSize: number;
    mimeType: string;
    isVerified: boolean;
    expiresAt?: string | null;
    createdAt: string;
    updatedAt: string;
}

interface RawSupplier {
    businessName?: string | null;
    supplierCode?: string | null;
    email?: string | null;
    phone?: string | null;
    status?: string | null;
    commissionRate?: string | number | null;
    createdAt?: string | null;
}

interface RawKycDetail {
    id: string;
    supplierId: string;
    status: AdminKycStatus | string;
    submittedAt?: string | null;
    reviewedAt?: string | null;
    reviewedBy?: string | null;
    rejectionReason?: string | null;
    verifiedAt?: string | null;
    expiresAt?: string | null;
    createdAt: string;
    updatedAt: string;
    documents: RawKycDocument[];
    supplier?: RawSupplier | null;
}

// ── Clean UI shapes ──────────────────────────────────────────────────────────

export interface AdminKycListItem {
    kycId: string;
    supplierId: string;
    businessName: string;
    supplierCode: string;
    email: string;
    status: AdminKycStatus;
    submittedAt?: string;
    documentCount: number;
    reviewedBy?: string;
}

export interface AdminKycListResult {
    total: number;
    page: number;
    limit: number;
    items: AdminKycListItem[];
}

export interface AdminKycDocument {
    id: string;
    documentType: AdminKycDocumentType;
    fileName: string;
    viewUrl?: string;
    fileSize: number;
    mimeType: string;
    isVerified: boolean;
    uploadedAt: string;
}

export interface AdminKycSupplier {
    businessName: string;
    supplierCode: string;
    email: string;
    phone?: string;
    status: string;
    commissionRate?: number;
    createdAt?: string;
}

export interface AdminKycDetail {
    id: string;
    supplierId: string;
    status: AdminKycStatus;
    submittedAt?: string;
    reviewedAt?: string;
    reviewedBy?: string;
    rejectionReason?: string;
    documents: AdminKycDocument[];
    supplier: AdminKycSupplier;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function toStatus(raw: string | undefined | null): AdminKycStatus {
    const upper = String(raw ?? '').toUpperCase();
    const valid: AdminKycStatus[] = ['PENDING_REVIEW', 'APPROVED', 'REJECTED', 'RESUBMISSION_REQUIRED'];
    return (valid.includes(upper as AdminKycStatus) ? upper : 'PENDING_REVIEW') as AdminKycStatus;
}

function toDocType(raw: string | undefined | null): AdminKycDocumentType {
    const upper = String(raw ?? '').toUpperCase();
    const valid: AdminKycDocumentType[] = ['BUSINESS_REGISTRATION', 'TAX_CERTIFICATE', 'OWNER_ID', 'BANK_PROOF', 'ADDRESS_PROOF'];
    return (valid.includes(upper as AdminKycDocumentType) ? upper : 'ADDRESS_PROOF') as AdminKycDocumentType;
}

function normalizeListItem(raw: RawListItem): AdminKycListItem {
    return {
        kycId: raw.kycId,
        supplierId: raw.supplierId,
        businessName: raw.businessName ?? 'Unnamed Supplier',
        supplierCode: raw.supplierCode ?? '',
        email: raw.email ?? '',
        status: toStatus(raw.status),
        submittedAt: raw.submittedAt ?? undefined,
        documentCount: raw.documentCount ?? 0,
        reviewedBy: raw.reviewedBy ?? undefined,
    };
}

function normalizeDocument(raw: RawKycDocument): AdminKycDocument {
    return {
        id: raw.id,
        documentType: toDocType(raw.documentType),
        fileName: raw.fileName,
        viewUrl: raw.viewUrl ?? undefined,
        fileSize: raw.fileSize,
        mimeType: raw.mimeType,
        isVerified: raw.isVerified,
        uploadedAt: raw.createdAt,
    };
}

function normalizeDetail(raw: RawKycDetail): AdminKycDetail {
    const supplier = raw.supplier ?? {};
    const commission = supplier.commissionRate;
    return {
        id: raw.id,
        supplierId: raw.supplierId,
        status: toStatus(raw.status),
        submittedAt: raw.submittedAt ?? undefined,
        reviewedAt: raw.reviewedAt ?? undefined,
        reviewedBy: raw.reviewedBy ?? undefined,
        rejectionReason: raw.rejectionReason ?? undefined,
        documents: (raw.documents ?? []).map(normalizeDocument),
        supplier: {
            businessName: supplier.businessName ?? 'Unnamed Supplier',
            supplierCode: supplier.supplierCode ?? '',
            email: supplier.email ?? '',
            phone: supplier.phone ?? undefined,
            status: supplier.status ?? 'PENDING',
            commissionRate: commission != null && commission !== ''
                ? Number(commission)
                : undefined,
            createdAt: supplier.createdAt ?? undefined,
        },
    };
}

// ── Params ───────────────────────────────────────────────────────────────────

export interface ListKycParams {
    page?: number;
    limit?: number;
    status?: AdminKycStatus | 'ALL';
    search?: string;
    fromDate?: string;
    toDate?: string;
}

export interface FlaggedDocument {
    documentId: string;
    reason: string;
}

// ── API ──────────────────────────────────────────────────────────────────────

export const adminKycApi = {
    async list(params: ListKycParams = {}, signal?: AbortSignal): Promise<AdminKycListResult> {
        try {
            const query: Record<string, string | number> = {
                page: params.page ?? 1,
                limit: params.limit ?? 20,
            };
            if (params.status && params.status !== 'ALL') query.status = params.status;
            if (params.search) query.search = params.search;
            if (params.fromDate) query.fromDate = params.fromDate;
            if (params.toDate) query.toDate = params.toDate;

            const response = await mainApi.get<ApiResponse<RawListResponse>>('/admin/kyc', {
                params: query,
                signal,
            });
            const raw = unwrap(response);
            return {
                total: raw.total,
                page: raw.page,
                limit: raw.limit,
                items: (raw.data ?? []).map(normalizeListItem),
            };
        } catch (err) {
            if (axios.isAxiosError(err) && err.code === 'ERR_CANCELED') throw err;
            throw toApiError(err, 'Failed to fetch KYC applications');
        }
    },

    async getBySupplier(supplierId: string, signal?: AbortSignal): Promise<AdminKycDetail> {
        try {
            const response = await mainApi.get<ApiResponse<RawKycDetail>>(
                `/admin/kyc/${supplierId}`,
                { signal },
            );
            return normalizeDetail(unwrap(response));
        } catch (err) {
            if (axios.isAxiosError(err) && err.code === 'ERR_CANCELED') throw err;
            throw toApiError(err, 'Failed to fetch KYC details');
        }
    },

    async approve(supplierId: string, note: string): Promise<AdminKycDetail> {
        try {
            const response = await mainApi.patch<ApiResponse<RawKycDetail>>(
                `/admin/kyc/${supplierId}/approve`,
                { note },
            );
            return normalizeDetail(unwrap(response));
        } catch (err) {
            throw toApiError(err, 'Failed to approve KYC');
        }
    },

    async reject(supplierId: string, reason: string, allowResubmit: boolean): Promise<AdminKycDetail> {
        try {
            const response = await mainApi.patch<ApiResponse<RawKycDetail>>(
                `/admin/kyc/${supplierId}/reject`,
                { reason, allowResubmit },
            );
            return normalizeDetail(unwrap(response));
        } catch (err) {
            throw toApiError(err, 'Failed to reject KYC');
        }
    },

    async requestResubmit(
        supplierId: string,
        note: string,
        flaggedDocuments: FlaggedDocument[],
    ): Promise<AdminKycDetail> {
        try {
            const response = await mainApi.patch<ApiResponse<RawKycDetail>>(
                `/admin/kyc/${supplierId}/request-resubmit`,
                { note, flaggedDocuments },
            );
            return normalizeDetail(unwrap(response));
        } catch (err) {
            throw toApiError(err, 'Failed to request resubmission');
        }
    },
};