/**
 * Supplier KYC API client
 */

import axios from 'axios';
import mainApi from './mainApi';
import { unwrap } from './response';
import { toApiError } from './errors';
import type { ApiResponse } from '../../features/admin/types/admin.types';

// ── Raw backend shape ────────────────────────────────────────────────────────

export type KycStatus = 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED';

export type KycDocumentType =
    | 'BUSINESS_REGISTRATION'
    | 'TAX_CERTIFICATE'
    | 'OWNER_ID'
    | 'BANK_PROOF'
    | 'ADDRESS_PROOF';

interface RawKycDocument {
    id?: string | null;
    documentType?: KycDocumentType | null;
    fileName?: string | null;
    publicId?: string | null;
    fileSize?: number | null;
    mimeType?: string | null;
    url?: string | null;
    uploadedAt?: string | null;
}

interface RawKycStatus {
    id: string | null;
    status: KycStatus;
    documents: RawKycDocument[];
    rejectionReason?: string | null;
    submittedAt?: string | null;
    reviewedAt?: string | null;
}

interface RawSignedUrl {
    url: string;
    method: string;
    fields: Record<string, string | number>;
    headers: Record<string, string>;
    publicId: string;
    expiresAt: number;
}

// ── Clean shape the UI consumes ──────────────────────────────────────────────

export interface KycDocument {
    id: string;
    documentType: KycDocumentType;
    fileName: string;
    publicId: string;
    fileSize: number;
    mimeType: string;
    url?: string;
    uploadedAt?: string;
}

export interface KycApplication {
    id: string | null;
    status: KycStatus;
    documents: KycDocument[];
    rejectionReason?: string;
    submittedAt?: string;
    reviewedAt?: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function normalizeDocument(raw: RawKycDocument): KycDocument {
    return {
        id: raw.id ?? '',
        documentType: raw.documentType ?? 'ADDRESS_PROOF',
        fileName: raw.fileName ?? '',
        publicId: raw.publicId ?? '',
        fileSize: raw.fileSize ?? 0,
        mimeType: raw.mimeType ?? '',
        url: raw.url ?? undefined,
        uploadedAt: raw.uploadedAt ?? undefined,
    };
}

function normalizeKycApplication(raw: RawKycStatus): KycApplication {
    return {
        id: raw.id,
        status: raw.status,
        documents: (raw.documents ?? []).map(normalizeDocument),
        rejectionReason: raw.rejectionReason ?? undefined,
        submittedAt: raw.submittedAt ?? undefined,
        reviewedAt: raw.reviewedAt ?? undefined,
    };
}

// ── API ──────────────────────────────────────────────────────────────────────

export const supplierKycApi = {
    /**
     * Get current KYC application status and uploaded documents.
     */
    async getStatus(signal?: AbortSignal): Promise<KycApplication> {
        try {
            const response = await mainApi.get<ApiResponse<RawKycStatus>>(
                '/supplier/kyc',
                { signal },
            );
            return normalizeKycApplication(unwrap(response));
        } catch (err) {
            if (axios.isAxiosError(err) && err.code === 'ERR_CANCELED') throw err;
            throw toApiError(err, 'Failed to fetch KYC status');
        }
    },

    /**
     * Upload a KYC document end-to-end:
     *   1. Request signed URL from backend
     *   2. Upload file directly to Cloudinary
     *   3. Confirm the upload with backend
     */
    async uploadDocument(
        documentType: KycDocumentType,
        file: File,
    ): Promise<KycDocument> {
        try {
            // Step 1 — signed URL
            const signedRes = await mainApi.post<ApiResponse<RawSignedUrl>>(
                '/supplier/kyc/documents/signed-url',
                { documentType },
            );
            const signed = unwrap(signedRes);

            // Step 2 — upload to Cloudinary
            const form = new FormData();
            Object.entries(signed.fields).forEach(([key, val]) => {
                form.append(key, String(val));
            });
            form.append('file', file);

            const cloudinaryRes = await axios.post(signed.url, form, {
                headers: signed.headers,
            });

            const cloudinaryPublicId: string =
                cloudinaryRes.data?.public_id ?? signed.publicId;

            // Step 3 — confirm with backend
            const confirmRes = await mainApi.post<ApiResponse<RawKycDocument>>(
                '/supplier/kyc/documents/confirm',
                {
                    documentType,
                    fileName: file.name,
                    publicId: cloudinaryPublicId,
                    fileSize: file.size,
                    mimeType: file.type,
                },
            );

            return normalizeDocument(unwrap(confirmRes));
        } catch (err) {
            throw toApiError(err, 'Failed to upload document');
        }
    },

    /**
     * Delete a previously uploaded document.
     */
    async deleteDocument(documentId: string): Promise<void> {
        try {
            await mainApi.delete<ApiResponse<null>>(
                `/supplier/kyc/documents/${documentId}`,
            );
        } catch (err) {
            throw toApiError(err, 'Failed to delete document');
        }
    },

    /**
     * Submit the KYC application for admin review.
     */
    async submit(): Promise<KycApplication> {
        try {
            const response = await mainApi.post<ApiResponse<RawKycStatus>>(
                '/supplier/kyc/submit',
                {},
            );
            return normalizeKycApplication(unwrap(response));
        } catch (err) {
            throw toApiError(err, 'Failed to submit KYC');
        }
    },
};